import { describe, it, expect } from 'vitest';
import { RootState } from 'store/rootReducer';
import { AiChatState } from '../slice';
import {
  selectAiChatIsAvailable,
  selectAiChatIsAwaitingFirstToken,
  selectAiChatIsGenerating,
  selectAiChatIsHistoryLoading,
  selectAiChatIsOffline,
  selectAiChatIsOpen,
  selectAiChatIsExpanded,
} from '../selectors';

const aiChat: AiChatState = {
  isOpen: true,
  isExpanded: true,
  conversationId: 'c_1',
  messages: [],
  status: 'offline',
  generation: null,
  isHistoryLoaded: false,
};

const rootState = (overrides: Partial<AiChatState> = {}, extra: Record<string, unknown> = {}) => ({
  aiChat: { ...aiChat, ...overrides },
  currentUser: { authenticated: true },
  asyncAction: { asyncActionMap: {} },
  ...extra,
}) as unknown as RootState;

describe('aiChat selectors', () => {
  it('reads the basic flags', () => {
    const state = rootState();

    expect(selectAiChatIsOpen(state)).toBe(true);
    expect(selectAiChatIsExpanded(state)).toBe(true);
    expect(selectAiChatIsOffline(state)).toBe(true);
    expect(selectAiChatIsGenerating(state)).toBe(false);
    expect(selectAiChatIsAvailable(state)).toBe(true);
  });

  it('is unavailable for signed-out users', () => {
    expect(selectAiChatIsAvailable(rootState({}, { currentUser: { authenticated: false } }))).toBe(false);
  });

  describe('selectAiChatIsAwaitingFirstToken', () => {
    it('is false without a generation', () => {
      expect(selectAiChatIsAwaitingFirstToken(rootState())).toBe(false);
    });

    it('is true until the answer has text', () => {
      const generation = { userMessageId: 'm_1', assistantMessageId: 'a_1' };
      const answer = {
        id: 'a_1', conversationId: 'c_1', role: 'assistant' as const, status: 'streaming' as const, createdAt: '',
      };

      expect(selectAiChatIsAwaitingFirstToken(rootState({
        generation: { userMessageId: 'm_1', assistantMessageId: null },
      }))).toBe(true);
      expect(selectAiChatIsAwaitingFirstToken(rootState({ generation, messages: [{ ...answer, content: '' }] })))
        .toBe(true);
      expect(selectAiChatIsAwaitingFirstToken(rootState({ generation, messages: [{ ...answer, content: 'Hi' }] })))
        .toBe(false);
    });
  });

  it('reads the history loading flag', () => {
    const state = rootState({}, {
      asyncAction: { asyncActionMap: { 'aiChat/loadAiChatHistory': { isLoading: true, isLoaded: false } } },
    });

    expect(selectAiChatIsHistoryLoading(state)).toBe(true);
  });
});
