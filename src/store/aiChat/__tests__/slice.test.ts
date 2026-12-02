import {
  describe, it, expect, beforeEach,
} from 'vitest';
import { AiChatMessage } from 'api/aiChat';
import reducer, {
  AiChatState,
  aiChatConversationCreated,
  aiChatConversationReset,
  aiChatStreamDelta,
  aiChatStreamEnded,
  aiChatStreamFailed,
  aiChatStreamStarted,
  checkAiChatHealthError,
  checkAiChatHealthSuccess,
  clearAiChatRequest,
  closeAiChat,
  loadAiChatHistorySuccess,
  openAiChat,
  retryAiChatMessage,
  sendAiChatMessage,
  stopAiChatGenerationRequest,
  toggleAiChatExpanded,
} from '../slice';

const baseState: AiChatState = {
  isOpen: false,
  isExpanded: false,
  conversationId: null,
  messages: [],
  status: 'unknown',
  generation: null,
  isHistoryLoaded: false,
};

const message = (overrides: Partial<AiChatMessage>): AiChatMessage => ({
  id: 'm_1',
  conversationId: 'c_1',
  role: 'user',
  content: 'Hello',
  status: 'done',
  createdAt: '2026-11-18T10:00:00.000Z',
  ...overrides,
});

const sendAndStart = () => {
  const send = sendAiChatMessage('Hello');
  const state = reducer({ ...baseState, conversationId: 'c_1' }, send);
  return { send, state: reducer(state, aiChatStreamStarted('a_1')) };
};

describe('aiChat slice', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('restores the open and expanded state and conversation id from the session', () => {
    sessionStorage.setItem('aiChat.session', JSON.stringify({ isOpen: true, isExpanded: true, conversationId: 'c_1' }));

    expect(reducer(undefined, { type: 'init' })).toEqual({
      ...baseState, isOpen: true, isExpanded: true, conversationId: 'c_1',
    });
  });

  it('opens and closes the chat', () => {
    const opened = reducer(baseState, openAiChat());

    expect(opened.isOpen).toBe(true);
    expect(reducer(opened, closeAiChat()).isOpen).toBe(false);
  });

  it('toggles the expanded panel', () => {
    const expanded = reducer(baseState, toggleAiChatExpanded());

    expect(expanded.isExpanded).toBe(true);
    expect(reducer(expanded, toggleAiChatExpanded()).isExpanded).toBe(false);
  });

  it('adds a pending user message and starts a generation on send', () => {
    const action = sendAiChatMessage('Hello');
    const state = reducer(baseState, action);

    expect(action.payload.clientMessageId).toEqual(expect.any(String));
    expect(state.messages).toEqual([expect.objectContaining({
      id: action.payload.clientMessageId,
      clientMessageId: action.payload.clientMessageId,
      role: 'user',
      content: 'Hello',
      status: 'pending',
    })]);
    expect(state.generation).toEqual({ userMessageId: action.payload.clientMessageId, assistantMessageId: null });
  });

  it('streams an answer into a new assistant message', () => {
    const { send, state } = sendAndStart();
    const streamed = reducer(reducer(state, aiChatStreamDelta('Hi ')), aiChatStreamDelta('there'));
    const ended = reducer(streamed, aiChatStreamEnded());

    expect(streamed.messages[1]).toMatchObject({
      id: 'a_1', role: 'assistant', content: 'Hi there', status: 'streaming',
    });
    expect(ended.generation).toBeNull();
    expect(ended.messages.map(({ id, status }) => [id, status])).toEqual([
      [send.payload.clientMessageId, 'done'],
      ['a_1', 'done'],
    ]);
  });

  it('ignores stream events without an active generation', () => {
    expect(reducer(baseState, aiChatStreamStarted('a_1'))).toBe(baseState);
    expect(reducer(baseState, aiChatStreamDelta('text'))).toBe(baseState);
    expect(reducer(baseState, aiChatStreamEnded())).toBe(baseState);
  });

  it('marks a stopped answer as cancelled', () => {
    const { state } = sendAndStart();
    const stopped = reducer(reducer(state, aiChatStreamDelta('Partial')), stopAiChatGenerationRequest());

    expect(stopped.generation).toBeNull();
    expect(stopped.messages[1]).toMatchObject({ content: 'Partial', status: 'cancelled' });
  });

  it('drops a partial answer and flags the user message on failure', () => {
    const { send, state } = sendAndStart();
    const error = { code: 'RATE_LIMIT', message: 'Too many requests' };
    const failed = reducer(state, aiChatStreamFailed({ messageId: send.payload.clientMessageId, error }));

    expect(failed.generation).toBeNull();
    expect(failed.conversationId).toBe('c_1');
    expect(failed.messages).toEqual([expect.objectContaining({ status: 'error', error })]);
  });

  it('forgets a conversation that no longer exists on the server', () => {
    const { send, state } = sendAndStart();
    const failed = reducer(state, aiChatStreamFailed({
      messageId: send.payload.clientMessageId,
      error: { code: 'CONVERSATION_NOT_FOUND', message: 'Not found', status: 404 },
    }));

    expect(failed.conversationId).toBeNull();
  });

  it('resets the failed message to pending on retry', () => {
    const failedMessage = message({ status: 'error', error: { code: 'X', message: 'x' } });
    const state = reducer(
      { ...baseState, messages: [failedMessage] },
      retryAiChatMessage({ content: 'Hello', clientMessageId: 'client_1', messageId: 'm_1' }),
    );

    expect(state.messages[0]).toMatchObject({ status: 'pending', error: undefined });
    expect(state.generation).toEqual({ userMessageId: 'm_1', assistantMessageId: null });
  });

  it('stores a newly created conversation', () => {
    const withLocalMessage = { ...baseState, messages: [message({ conversationId: '' })] };
    const state = reducer(withLocalMessage, aiChatConversationCreated('c_9'));

    expect(state).toMatchObject({ conversationId: 'c_9', isHistoryLoaded: true });
    expect(state.messages[0].conversationId).toBe('c_9');
  });

  describe('loadAiChatHistorySuccess', () => {
    it('loads the history and adopts its conversation', () => {
      const history = [message({ id: 'm_1' }), message({ id: 'a_1', role: 'assistant' })];
      const state = reducer(baseState, loadAiChatHistorySuccess({ conversationId: 'c_1', messages: history }));

      expect(state).toMatchObject({ conversationId: 'c_1', isHistoryLoaded: true, messages: history });
    });

    it('keeps local messages that are not in the history', () => {
      const local = message({ id: 'local_1', content: 'Local' });
      const state = reducer(
        { ...baseState, conversationId: 'c_1', messages: [local] },
        loadAiChatHistorySuccess({ conversationId: 'c_1', messages: [message({ id: 'm_1' })] }),
      );

      expect(state.messages.map(({ id }) => id)).toEqual(['m_1', 'local_1']);
    });

    it('keeps a conversation started while the history was loading', () => {
      const local = message({ id: 'local_1', conversationId: 'c_new' });
      const state = reducer(
        { ...baseState, conversationId: 'c_new', messages: [local] },
        loadAiChatHistorySuccess({ conversationId: 'c_old', messages: [message({ id: 'm_1' })] }),
      );

      expect(state).toMatchObject({ conversationId: 'c_new', isHistoryLoaded: true, messages: [local] });
    });
  });

  it('resets the conversation', () => {
    const state = reducer(
      { ...baseState, conversationId: 'c_1', messages: [message({})] },
      aiChatConversationReset(),
    );

    expect(state).toMatchObject({
      conversationId: null, messages: [], generation: null, isHistoryLoaded: true,
    });
  });

  it('clears messages and any generation', () => {
    const { state } = sendAndStart();

    expect(reducer(state, clearAiChatRequest())).toMatchObject({
      messages: [], generation: null, conversationId: 'c_1',
    });
  });

  it('tracks the backend status', () => {
    expect(reducer(baseState, checkAiChatHealthSuccess({ status: 'online' })).status).toBe('online');
    expect(reducer(baseState, checkAiChatHealthSuccess({ status: 'offline' })).status).toBe('offline');
    expect(reducer(baseState, checkAiChatHealthError([])).status).toBe('offline');
  });
});
