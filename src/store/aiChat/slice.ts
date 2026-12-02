import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';
import { ErrorInfo } from '#shared/types/common';
import {
  AiChatError, AiChatHealth, AiChatMessage, AiChatRetryPayload,
} from 'api/aiChat';
import { loadAiChatSession } from 'utils/aiChatSession';

const ACTION_PREFIX = 'aiChat';

export const AI_CHAT_CONVERSATION_NOT_FOUND = 'CONVERSATION_NOT_FOUND';

export type AiChatStatus = 'unknown' | 'online' | 'offline';

interface AiChatGeneration {
  userMessageId: string;
  assistantMessageId: string | null;
}

export interface AiChatState {
  isOpen: boolean;
  // Full-height panel on desktop and tablet; on mobile the chat is always full screen
  isExpanded: boolean;
  conversationId: string | null;
  messages: AiChatMessage[];
  status: AiChatStatus;
  generation: AiChatGeneration | null;
  isHistoryLoaded: boolean;
}

const getInitialState = (): AiChatState => ({
  ...loadAiChatSession(),
  messages: [],
  status: 'unknown',
  generation: null,
  isHistoryLoaded: false,
});

const now = () => new Date().toISOString();

export const sendAiChatMessage = createAction(
  `${ACTION_PREFIX}/sendAiChatMessage`,
  (content: string) => ({
    payload: { content, clientMessageId: uuidv4(), createdAt: now() },
  }),
);
// Resends a failed message with its original clientMessageId so the backend can deduplicate it
export const retryAiChatMessage = createAction<AiChatRetryPayload>(`${ACTION_PREFIX}/retryAiChatMessage`);

export const aiChatStreamStarted = createAction(
  `${ACTION_PREFIX}/aiChatStreamStarted`,
  (messageId: string) => ({ payload: { messageId, createdAt: now() } }),
);
export const aiChatStreamFailed = createAction<{ messageId: string; error: AiChatError }>(
  `${ACTION_PREFIX}/aiChatStreamFailed`,
);

export const checkAiChatHealthRequest = createAction(`${ACTION_PREFIX}/checkAiChatHealthRequest`);
export const checkAiChatHealthError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/checkAiChatHealthError`);

// null: no conversation is stored in this tab, so the latest one on the server is loaded
export const loadAiChatHistoryRequest = createAction<string | null>(`${ACTION_PREFIX}/loadAiChatHistoryRequest`);
export const loadAiChatHistoryError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/loadAiChatHistoryError`);

export const stopAiChatGenerationRequest = createAction(`${ACTION_PREFIX}/stopAiChatGenerationRequest`);
export const stopAiChatGenerationSuccess = createAction(`${ACTION_PREFIX}/stopAiChatGenerationSuccess`);
export const stopAiChatGenerationError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/stopAiChatGenerationError`);

export const clearAiChatRequest = createAction(`${ACTION_PREFIX}/clearAiChatRequest`);
export const clearAiChatSuccess = createAction(`${ACTION_PREFIX}/clearAiChatSuccess`);
export const clearAiChatError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/clearAiChatError`);

const finishGeneration = (
  state: AiChatState,
  assistantStatus: AiChatMessage['status'],
): AiChatState => {
  const { generation } = state;
  if (!generation) {
    return state;
  }
  return {
    ...state,
    generation: null,
    messages: state.messages.map((message) => {
      if (message.id === generation.userMessageId) {
        return { ...message, status: 'done' };
      }
      if (message.id === generation.assistantMessageId) {
        return { ...message, status: assistantStatus };
      }
      return message;
    }),
  };
};

const startGeneration = (state: AiChatState, userMessageId: string): AiChatState => ({
  ...state,
  generation: { userMessageId, assistantMessageId: null },
});

const aiChatSlice = createSlice({
  name: ACTION_PREFIX,
  initialState: getInitialState,
  reducers: {
    openAiChat(state) {
      return { ...state, isOpen: true };
    },
    closeAiChat(state) {
      return { ...state, isOpen: false };
    },
    toggleAiChatExpanded(state) {
      return { ...state, isExpanded: !state.isExpanded };
    },
    aiChatConversationCreated(state, action: PayloadAction<string>) {
      return {
        ...state,
        conversationId: action.payload,
        // A new conversation has no server history to load
        isHistoryLoaded: true,
        messages: state.messages.map((message) => ({ ...message, conversationId: action.payload })),
      };
    },
    aiChatStreamDelta(state, action: PayloadAction<string>) {
      const assistantMessageId = state.generation?.assistantMessageId;
      if (!assistantMessageId) {
        return state;
      }
      return {
        ...state,
        messages: state.messages.map((message) => (message.id === assistantMessageId
          ? { ...message, content: `${message.content}${action.payload}` }
          : message)),
      };
    },
    aiChatStreamEnded(state) {
      return finishGeneration(state, 'done');
    },
    checkAiChatHealthSuccess(state, action: PayloadAction<AiChatHealth>) {
      return { ...state, status: action.payload.status === 'online' ? 'online' : 'offline' };
    },
    loadAiChatHistorySuccess(
      state,
      { payload }: PayloadAction<{ conversationId: string | null; messages: AiChatMessage[] }>,
    ) {
      const conversationId = state.conversationId ?? payload.conversationId;
      // A new conversation was started while the history was loading: keep it
      if (conversationId !== payload.conversationId) {
        return { ...state, isHistoryLoaded: true };
      }
      const historyIds = new Set(payload.messages.map(({ id }) => id));
      return {
        ...state,
        conversationId,
        isHistoryLoaded: true,
        messages: [
          ...payload.messages,
          ...state.messages.filter(({ id }) => !historyIds.has(id)),
        ],
      };
    },
    // The stored conversation no longer exists on the server — start a new one on the next message
    aiChatConversationReset(state) {
      return {
        ...state, conversationId: null, messages: [], generation: null, isHistoryLoaded: true,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendAiChatMessage, (state, { payload }) => startGeneration({
        ...state,
        messages: [...state.messages, {
          id: payload.clientMessageId,
          clientMessageId: payload.clientMessageId,
          conversationId: state.conversationId ?? '',
          role: 'user',
          content: payload.content,
          status: 'pending',
          createdAt: payload.createdAt,
        }],
      }, payload.clientMessageId))
      .addCase(retryAiChatMessage, (state, { payload }) => startGeneration({
        ...state,
        messages: state.messages.map((message) => (message.id === payload.messageId
          ? { ...message, status: 'pending', error: undefined }
          : message)),
      }, payload.messageId))
      .addCase(aiChatStreamStarted, (state, { payload }) => {
        if (!state.generation) {
          return state;
        }
        return {
          ...state,
          generation: { ...state.generation, assistantMessageId: payload.messageId },
          messages: [...state.messages, {
            id: payload.messageId,
            conversationId: state.conversationId ?? '',
            role: 'assistant',
            content: '',
            status: 'streaming',
            createdAt: payload.createdAt,
          }],
        };
      })
      .addCase(aiChatStreamFailed, (state, { payload }) => ({
        ...state,
        generation: null,
        // The stored conversation is gone on the server: "Retry" then starts a new one
        conversationId: payload.error.status === 404 || payload.error.code === AI_CHAT_CONVERSATION_NOT_FOUND
          ? null
          : state.conversationId,
        // A partial answer is dropped: "Retry" asks for a fresh one
        messages: state.messages
          .filter(({ id }) => id !== state.generation?.assistantMessageId)
          .map((message) => (message.id === payload.messageId
            ? { ...message, status: 'error', error: payload.error }
            : message)),
      }))
      .addCase(stopAiChatGenerationRequest, (state) => finishGeneration(state, 'cancelled'))
      .addCase(clearAiChatRequest, (state) => ({ ...state, messages: [], generation: null }))
      .addCase(checkAiChatHealthError, (state) => ({ ...state, status: 'offline' }));
  },
});

export const {
  openAiChat,
  closeAiChat,
  toggleAiChatExpanded,
  aiChatConversationCreated,
  aiChatStreamDelta,
  aiChatStreamEnded,
  checkAiChatHealthSuccess,
  loadAiChatHistorySuccess,
  aiChatConversationReset,
} = aiChatSlice.actions;

export default aiChatSlice.reducer;
