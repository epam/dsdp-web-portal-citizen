import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import {
  lastValueFrom, Observable, of, Subject, throwError,
} from 'rxjs';
import { toArray } from 'rxjs/operators';
import { Action } from '@reduxjs/toolkit';
import { StateObservable } from 'redux-observable';
import * as aiChatApi from 'api/aiChat';
import { EventStreamError } from 'api/eventStreamError';
import { RootState } from 'store/rootReducer';
import { saveAiChatSession } from 'utils/aiChatSession';
import {
  checkAiChatHealthEpic,
  clearAiChatEpic,
  loadAiChatHistoryEpic,
  persistAiChatSessionEpic,
  sendAiChatMessageEpic,
  stopAiChatGenerationEpic,
} from '../operations';
import {
  AiChatState,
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
} from '../slice';

vi.mock('api/aiChat', () => ({
  getAiChatHealth: vi.fn(),
  getAiChatMessages: vi.fn(),
  getLatestAiChatConversationId: vi.fn(),
  createAiChatConversation: vi.fn(),
  sendAiChatMessage: vi.fn(),
  cancelAiChatGeneration: vi.fn(),
  clearAiChatMessages: vi.fn(),
}));

vi.mock('utils/aiChatSession', () => ({
  loadAiChatSession: vi.fn(() => ({ isOpen: false, isExpanded: false, conversationId: null })),
  saveAiChatSession: vi.fn(),
}));

const apiMock = vi.mocked(aiChatApi);

const aiChatState = (overrides: Partial<AiChatState> = {}): AiChatState => ({
  isOpen: true,
  isExpanded: false,
  conversationId: 'c_1',
  messages: [],
  status: 'online',
  generation: null,
  isHistoryLoaded: false,
  ...overrides,
});

const stateOf = (overrides: Partial<AiChatState> = {}) => new StateObservable<RootState>(
  new Subject<RootState>(),
  { aiChat: aiChatState(overrides) } as RootState,
);

const collect = (output$: Observable<Action>) => lastValueFrom(output$.pipe(toArray()));

describe('aiChat operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('checkAiChatHealthEpic', () => {
    it('reports the backend status', async () => {
      apiMock.getAiChatHealth.mockReturnValue(of({ status: 'online' }));

      await expect(collect(checkAiChatHealthEpic(of(checkAiChatHealthRequest()))))
        .resolves.toEqual([checkAiChatHealthSuccess({ status: 'online' })]);
    });

    it('treats a failed check as offline', async () => {
      apiMock.getAiChatHealth.mockReturnValue(throwError(() => new Error('down')));

      await expect(collect(checkAiChatHealthEpic(of(checkAiChatHealthRequest()))))
        .resolves.toEqual([checkAiChatHealthError([])]);
    });
  });

  describe('loadAiChatHistoryEpic', () => {
    const messages = [{
      id: 'm_1', conversationId: 'c_1', role: 'user' as const, content: 'Hi', status: 'done' as const, createdAt: '',
    }];

    it('loads the stored conversation', async () => {
      apiMock.getAiChatMessages.mockReturnValue(of(messages));

      await expect(collect(loadAiChatHistoryEpic(of(loadAiChatHistoryRequest('c_1')))))
        .resolves.toEqual([loadAiChatHistorySuccess({ conversationId: 'c_1', messages })]);
      expect(apiMock.getLatestAiChatConversationId).not.toHaveBeenCalled();
    });

    it('falls back to the latest conversation on the server', async () => {
      apiMock.getLatestAiChatConversationId.mockReturnValue(of('c_2'));
      apiMock.getAiChatMessages.mockReturnValue(of(messages));

      await expect(collect(loadAiChatHistoryEpic(of(loadAiChatHistoryRequest(null)))))
        .resolves.toEqual([loadAiChatHistorySuccess({ conversationId: 'c_2', messages })]);
      expect(apiMock.getAiChatMessages).toHaveBeenCalledWith('c_2');
    });

    it('finishes with an empty history when the user has no conversations', async () => {
      apiMock.getLatestAiChatConversationId.mockReturnValue(of(null));

      await expect(collect(loadAiChatHistoryEpic(of(loadAiChatHistoryRequest(null)))))
        .resolves.toEqual([loadAiChatHistorySuccess({ conversationId: null, messages: [] })]);
    });

    it('resets a conversation that is gone and ends the request without a toast', async () => {
      apiMock.getAiChatMessages.mockReturnValue(throwError(() => ({ status: 404 })));

      await expect(collect(loadAiChatHistoryEpic(of(loadAiChatHistoryRequest('c_1')))))
        .resolves.toEqual([aiChatConversationReset(), loadAiChatHistoryError([])]);
    });

    it('shows a try-again notification on other errors', async () => {
      apiMock.getAiChatMessages.mockReturnValue(throwError(() => ({ status: 500 })));

      const [action] = await collect(loadAiChatHistoryEpic(of(loadAiChatHistoryRequest('c_1'))));

      expect(action).toMatchObject({
        type: loadAiChatHistoryError.type,
        payload: [expect.objectContaining({ message: 'errors:notification.tryAgain.message' })],
      });
    });
  });

  describe('sendAiChatMessageEpic', () => {
    const send = sendAiChatMessage('Hello');
    const { clientMessageId } = send.payload;

    it('streams the answer into the existing conversation', async () => {
      apiMock.sendAiChatMessage.mockReturnValue(of(
        { type: 'message.start' as const, messageId: 'a_1', role: 'assistant' as const },
        { type: 'message.delta' as const, text: 'Hi' },
        { type: 'message.end' as const, messageId: 'a_1', finishReason: 'stop' },
      ));

      const actions = await collect(sendAiChatMessageEpic(of(send), stateOf()));

      expect(apiMock.sendAiChatMessage).toHaveBeenCalledWith('c_1', { content: 'Hello', clientMessageId });
      expect(actions.map(({ type }) => type)).toEqual([
        aiChatStreamStarted.type, aiChatStreamDelta.type, aiChatStreamEnded.type, aiChatStreamEnded.type,
      ]);
    });

    it('creates a conversation first when there is none', async () => {
      apiMock.createAiChatConversation.mockReturnValue(of({ conversationId: 'c_new' }));
      apiMock.sendAiChatMessage.mockReturnValue(of());

      const actions = await collect(sendAiChatMessageEpic(of(send), stateOf({ conversationId: null })));

      expect(actions).toEqual([aiChatConversationCreated('c_new'), aiChatStreamEnded()]);
      expect(apiMock.sendAiChatMessage).toHaveBeenCalledWith('c_new', expect.anything());
    });

    it('reports an error event from the stream', async () => {
      apiMock.sendAiChatMessage.mockReturnValue(of({
        type: 'error' as const, code: 'RATE_LIMIT', message: 'Too many requests', retryable: true,
      }));

      await expect(collect(sendAiChatMessageEpic(of(send), stateOf()))).resolves.toEqual([aiChatStreamFailed({
        messageId: clientMessageId,
        error: { code: 'RATE_LIMIT', message: 'Too many requests', retryable: true },
      })]);
    });

    it('reads the error body of a rejected request', async () => {
      apiMock.sendAiChatMessage.mockReturnValue(throwError(
        () => new EventStreamError(409, { code: 'CONVERSATION_BUSY', message: 'Busy' }),
      ));

      await expect(collect(sendAiChatMessageEpic(of(send), stateOf()))).resolves.toEqual([aiChatStreamFailed({
        messageId: clientMessageId,
        error: { code: 'CONVERSATION_BUSY', message: 'Busy', status: 409 },
      })]);
    });

    it('maps a bare 404 to a missing conversation', async () => {
      apiMock.sendAiChatMessage.mockReturnValue(throwError(() => new EventStreamError(404, null)));

      const [action] = await collect(sendAiChatMessageEpic(of(send), stateOf()));

      expect(action).toMatchObject({ payload: { error: { code: 'CONVERSATION_NOT_FOUND', status: 404 } } });
    });

    it('maps any other failure to an unknown error', async () => {
      apiMock.sendAiChatMessage.mockReturnValue(throwError(() => new Error('Network down')));

      const [action] = await collect(sendAiChatMessageEpic(of(send), stateOf()));

      expect(action).toMatchObject({ payload: { error: { code: 'UNKNOWN', message: 'Network down' } } });
    });

    it('retries with the original clientMessageId and reports against the local message', async () => {
      apiMock.sendAiChatMessage.mockReturnValue(throwError(() => 'offline'));
      const retry = retryAiChatMessage({ content: 'Hello', clientMessageId: 'client_1', messageId: 'server_1' });

      const actions = await collect(sendAiChatMessageEpic(of(retry), stateOf()));

      expect(apiMock.sendAiChatMessage).toHaveBeenCalledWith('c_1', { content: 'Hello', clientMessageId: 'client_1' });
      expect(actions).toEqual([aiChatStreamFailed({
        messageId: 'server_1',
        error: { code: 'UNKNOWN', message: 'offline' },
      })]);
    });

    it('stops listening to the stream on Stop', async () => {
      const stream$ = new Subject<aiChatApi.AiChatStreamEvent>();
      apiMock.sendAiChatMessage.mockReturnValue(stream$);
      const action$ = new Subject<Action>();
      const emitted: Action[] = [];

      sendAiChatMessageEpic(action$, stateOf()).subscribe((action) => emitted.push(action));
      action$.next(send);
      stream$.next({ type: 'message.delta', text: 'Partial' });
      action$.next(stopAiChatGenerationRequest());
      stream$.next({ type: 'message.delta', text: 'ignored' });

      expect(emitted).toEqual([aiChatStreamDelta('Partial')]);
      expect(stream$.observed).toBe(false);
    });
  });

  describe('stopAiChatGenerationEpic', () => {
    it('cancels the generation on the server', async () => {
      apiMock.cancelAiChatGeneration.mockReturnValue(of(null) as never);

      await expect(collect(stopAiChatGenerationEpic(of(stopAiChatGenerationRequest()), stateOf())))
        .resolves.toEqual([stopAiChatGenerationSuccess()]);
      expect(apiMock.cancelAiChatGeneration).toHaveBeenCalledWith('c_1');
    });

    it('needs no request without a conversation', async () => {
      const output$ = stopAiChatGenerationEpic(of(stopAiChatGenerationRequest()), stateOf({ conversationId: null }));

      await expect(collect(output$)).resolves.toEqual([stopAiChatGenerationSuccess()]);
      expect(apiMock.cancelAiChatGeneration).not.toHaveBeenCalled();
    });

    it('ends quietly when the cancel call fails', async () => {
      apiMock.cancelAiChatGeneration.mockReturnValue(throwError(() => new Error('fail')));

      await expect(collect(stopAiChatGenerationEpic(of(stopAiChatGenerationRequest()), stateOf())))
        .resolves.toEqual([stopAiChatGenerationError([])]);
    });
  });

  describe('clearAiChatEpic', () => {
    it('deletes the conversation messages', async () => {
      apiMock.clearAiChatMessages.mockReturnValue(of(null) as never);

      await expect(collect(clearAiChatEpic(of(clearAiChatRequest()), stateOf())))
        .resolves.toEqual([clearAiChatSuccess()]);
      expect(apiMock.clearAiChatMessages).toHaveBeenCalledWith('c_1');
    });

    it('needs no request without a conversation', async () => {
      await expect(collect(clearAiChatEpic(of(clearAiChatRequest()), stateOf({ conversationId: null }))))
        .resolves.toEqual([clearAiChatSuccess()]);
    });

    it('shows a try-again notification when deleting fails', async () => {
      apiMock.clearAiChatMessages.mockReturnValue(throwError(() => new Error('fail')));

      const [action] = await collect(clearAiChatEpic(of(clearAiChatRequest()), stateOf()));

      expect(action).toMatchObject({
        type: clearAiChatError.type,
        payload: [expect.objectContaining({ message: 'errors:notification.tryAgain.message' })],
      });
    });
  });

  describe('persistAiChatSessionEpic', () => {
    it('saves the current session, then only when the open or expanded state or conversation id change', () => {
      const state$ = new Subject<RootState>();
      const stateObservable = new StateObservable<RootState>(state$, { aiChat: aiChatState() } as RootState);

      persistAiChatSessionEpic(of(), stateObservable).subscribe();
      state$.next({ aiChat: aiChatState({ isOpen: false }) } as RootState);
      state$.next({ aiChat: aiChatState({ isOpen: false, messages: [] }) } as RootState);
      state$.next({ aiChat: aiChatState({ isOpen: false, conversationId: 'c_2' }) } as RootState);
      state$.next({ aiChat: aiChatState({ isOpen: false, isExpanded: true, conversationId: 'c_2' }) } as RootState);

      expect(vi.mocked(saveAiChatSession).mock.calls.map(([session]) => session)).toEqual([
        { isOpen: true, isExpanded: false, conversationId: 'c_1' },
        { isOpen: false, isExpanded: false, conversationId: 'c_1' },
        { isOpen: false, isExpanded: false, conversationId: 'c_2' },
        { isOpen: false, isExpanded: true, conversationId: 'c_2' },
      ]);
    });
  });
});
