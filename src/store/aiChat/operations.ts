import { Action, isAnyOf } from '@reduxjs/toolkit';
import { StateObservable } from 'redux-observable';
import {
  concat, defer, EMPTY, Observable, of, throwError,
} from 'rxjs';
import {
  catchError, distinctUntilChanged, filter, ignoreElements, map, mergeMap, switchMap, takeUntil, tap,
} from 'rxjs/operators';
import isEqual from 'lodash/isEqual';
import {
  AiChatError,
  AiChatStreamEvent,
  cancelAiChatGeneration,
  clearAiChatMessages,
  createAiChatConversation,
  getAiChatHealth,
  getAiChatMessages,
  getLatestAiChatConversationId,
  sendAiChatMessage as sendAiChatMessageApi,
} from 'api/aiChat';
import { EventStreamError } from 'api/eventStreamError';
import { tryAgainNotificationErrorProps } from 'constants/errorProps';
import { RootState } from 'store/rootReducer';
import { saveAiChatSession } from 'utils/aiChatSession';
import {
  AI_CHAT_CONVERSATION_NOT_FOUND,
  aiChatConversationCreated,
  aiChatConversationReset,
  aiChatStreamDelta,
  aiChatStreamEnded,
  aiChatStreamFailed,
  aiChatStreamStarted,
  checkAiChatHealthError,
  checkAiChatHealthRequest,
  checkAiChatHealthSuccess,
  clearAiChatError,
  clearAiChatRequest,
  clearAiChatSuccess,
  loadAiChatHistoryError,
  loadAiChatHistoryRequest,
  loadAiChatHistorySuccess,
  retryAiChatMessage,
  sendAiChatMessage,
  stopAiChatGenerationError,
  stopAiChatGenerationRequest,
  stopAiChatGenerationSuccess,
} from './slice';

type AiChatStateObservable = StateObservable<RootState>;

const UNKNOWN_ERROR_CODE = 'UNKNOWN';

const abortGeneration = isAnyOf(stopAiChatGenerationRequest, clearAiChatRequest, aiChatConversationReset);

const isAiChatError = (error: unknown): error is AiChatError => (
  typeof error === 'object' && error !== null && 'code' in error && 'message' in error
);

const toAiChatError = (error: unknown): AiChatError => {
  if (isAiChatError(error)) {
    return { code: error.code, message: error.message, retryable: error.retryable };
  }
  // Errors raised before streaming starts (404, 409 CONVERSATION_BUSY, 400) arrive as a JSON body
  if (error instanceof EventStreamError) {
    const body = isAiChatError(error.response) ? error.response : null;
    return {
      code: body?.code ?? (error.status === 404 ? AI_CHAT_CONVERSATION_NOT_FOUND : UNKNOWN_ERROR_CODE),
      message: body?.message ?? error.message,
      status: error.status,
    };
  }
  return { code: UNKNOWN_ERROR_CODE, message: error instanceof Error ? error.message : String(error) };
};

const toStreamActions = (event: AiChatStreamEvent): Observable<Action> => {
  switch (event.type) {
    case 'message.start':
      return of(aiChatStreamStarted(event.messageId));
    case 'message.delta':
      return of(aiChatStreamDelta(event.text));
    case 'message.end':
      return of(aiChatStreamEnded());
    default:
      return throwError(() => event);
  }
};

export const checkAiChatHealthEpic = (action$: Observable<Action>) => action$.pipe(
  filter(checkAiChatHealthRequest.match),
  switchMap(() => getAiChatHealth().pipe(
    map((health) => checkAiChatHealthSuccess(health)),
    catchError(() => of(checkAiChatHealthError([]))),
  )),
);

export const loadAiChatHistoryEpic = (action$: Observable<Action>) => action$.pipe(
  filter(loadAiChatHistoryRequest.match),
  switchMap(({ payload: storedConversationId }) => (
    storedConversationId ? of(storedConversationId) : getLatestAiChatConversationId()
  ).pipe(
    mergeMap((conversationId) => (conversationId
      ? getAiChatMessages(conversationId).pipe(map((messages) => ({ conversationId, messages })))
      : of({ conversationId: null, messages: [] }))),
    map((history) => loadAiChatHistorySuccess(history)),
    // A 404 means the stored conversation is gone: start fresh. The request still has to finish
    // with an Error action, otherwise its loading flag stays on; an empty list shows no toast
    catchError((serverResponse) => (serverResponse?.status === 404
      ? of(aiChatConversationReset(), loadAiChatHistoryError([]))
      : of(loadAiChatHistoryError([tryAgainNotificationErrorProps()])))),
  )),
);

// One generation at a time: a new message replaces the previous stream; Stop, Clear or a
// conversation reset abort it (unsubscribing aborts the underlying request)
export const sendAiChatMessageEpic = (action$: Observable<Action>, state$: AiChatStateObservable) => action$.pipe(
  filter(isAnyOf(sendAiChatMessage, retryAiChatMessage)),
  switchMap(({ payload }) => {
    const { content, clientMessageId } = payload;
    const messageId = 'messageId' in payload ? payload.messageId : clientMessageId;
    const { conversationId } = state$.value.aiChat;
    const conversation$ = conversationId
      ? of({ conversationId, isNew: false })
      : createAiChatConversation().pipe(map((response) => ({ conversationId: response.conversationId, isNew: true })));

    return conversation$.pipe(
      mergeMap(({ conversationId: id, isNew }) => concat(
        isNew ? of(aiChatConversationCreated(id)) : EMPTY,
        sendAiChatMessageApi(id, { content, clientMessageId }).pipe(mergeMap(toStreamActions)),
        // Covers a stream that closes without a message.end event; no-op otherwise
        defer(() => of(aiChatStreamEnded())),
      )),
      takeUntil(action$.pipe(filter(abortGeneration))),
      catchError((error) => of(aiChatStreamFailed({ messageId, error: toAiChatError(error) }))),
    );
  }),
);

export const stopAiChatGenerationEpic = (action$: Observable<Action>, state$: AiChatStateObservable) => action$.pipe(
  filter(stopAiChatGenerationRequest.match),
  mergeMap(() => {
    const { conversationId } = state$.value.aiChat;
    if (!conversationId) {
      return of(stopAiChatGenerationSuccess());
    }
    return cancelAiChatGeneration(conversationId).pipe(
      map(() => stopAiChatGenerationSuccess()),
      // The stream is already aborted on the client; a failed cancel call needs no user action
      catchError(() => of(stopAiChatGenerationError([]))),
    );
  }),
);

export const clearAiChatEpic = (action$: Observable<Action>, state$: AiChatStateObservable) => action$.pipe(
  filter(clearAiChatRequest.match),
  switchMap(() => {
    const { conversationId } = state$.value.aiChat;
    if (!conversationId) {
      return of(clearAiChatSuccess());
    }
    return clearAiChatMessages(conversationId).pipe(
      map(() => clearAiChatSuccess()),
      catchError(() => of(clearAiChatError([tryAgainNotificationErrorProps()]))),
    );
  }),
);

export const persistAiChatSessionEpic = (_action$: Observable<Action>, state$: AiChatStateObservable) => state$.pipe(
  map(({ aiChat }) => ({
    isOpen: aiChat.isOpen,
    isExpanded: aiChat.isExpanded,
    conversationId: aiChat.conversationId,
  })),
  distinctUntilChanged(isEqual),
  tap(saveAiChatSession),
  ignoreElements(),
);
