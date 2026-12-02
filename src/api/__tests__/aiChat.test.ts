import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { lastValueFrom, of } from 'rxjs';
import { toArray } from 'rxjs/operators';
import { api } from '..';
import {
  cancelAiChatGeneration,
  clearAiChatMessages,
  createAiChatConversation,
  getAiChatHealth,
  getAiChatMessages,
  getLatestAiChatConversationId,
  sendAiChatMessage,
} from '../aiChat';

vi.mock('..', () => ({
  api: {
    get$: vi.fn(),
    post$: vi.fn(),
    delete$: vi.fn(),
    postEventStream$: vi.fn(),
  },
}));

const apiMock = vi.mocked(api);
const ajaxResponse = (response: unknown) => of({ response } as never);

describe('aiChat api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAiChatHealth', () => {
    it('returns the health payload', async () => {
      apiMock.get$.mockReturnValue(ajaxResponse({ status: 'online' }));

      await expect(lastValueFrom(getAiChatHealth())).resolves.toEqual({ status: 'online' });
      expect(apiMock.get$).toHaveBeenCalledWith('api/chat/health');
    });

    it('fails on a non-JSON body, e.g. an HTML fallback page', async () => {
      apiMock.get$.mockReturnValue(ajaxResponse(null));

      await expect(lastValueFrom(getAiChatHealth())).rejects.toThrow('Unexpected AI chat API response');
    });
  });

  describe('createAiChatConversation', () => {
    it('returns the new conversation id', async () => {
      apiMock.post$.mockReturnValue(ajaxResponse({ conversationId: 'c_1' }));

      await expect(lastValueFrom(createAiChatConversation())).resolves.toEqual({ conversationId: 'c_1' });
      expect(apiMock.post$).toHaveBeenCalledWith('api/chat/conversations', {});
    });

    it('fails when the id is missing', async () => {
      apiMock.post$.mockReturnValue(ajaxResponse({}));

      await expect(lastValueFrom(createAiChatConversation())).rejects.toThrow();
    });
  });

  describe('getLatestAiChatConversationId', () => {
    it('returns the most recently updated conversation', async () => {
      apiMock.get$.mockReturnValue(ajaxResponse([
        { id: 'c_old', updatedAt: '2026-11-01T10:00:00Z' },
        { id: 'c_new', updatedAt: '2026-11-18T10:00:00Z' },
      ]));

      await expect(lastValueFrom(getLatestAiChatConversationId())).resolves.toBe('c_new');
      expect(apiMock.get$).toHaveBeenCalledWith('api/chat/conversations');
    });

    it('returns null when the user has no conversations', async () => {
      apiMock.get$.mockReturnValue(ajaxResponse([]));

      await expect(lastValueFrom(getLatestAiChatConversationId())).resolves.toBeNull();
    });
  });

  describe('getAiChatMessages', () => {
    it('returns the page messages oldest first', async () => {
      apiMock.get$.mockReturnValue(ajaxResponse({
        messages: [
          { id: 'm_2', createdAt: '2026-11-18T10:01:00Z' },
          { id: 'm_1', createdAt: '2026-11-18T10:00:00Z' },
        ],
        hasMore: false,
      }));

      const messages = await lastValueFrom(getAiChatMessages('c 1'));

      expect(messages.map(({ id }) => id)).toEqual(['m_1', 'm_2']);
      expect(apiMock.get$).toHaveBeenCalledWith('api/chat/conversations/c%201/messages?limit=50');
    });

    it('fails when the body is not a message page', async () => {
      apiMock.get$.mockReturnValue(ajaxResponse([]));

      await expect(lastValueFrom(getAiChatMessages('c_1'))).rejects.toThrow();
    });
  });

  describe('sendAiChatMessage', () => {
    it('maps server-sent events to stream events and skips unknown ones', async () => {
      apiMock.postEventStream$.mockReturnValue(of(
        { event: 'message.start', data: '{"messageId":"a_1","role":"assistant"}' },
        { event: 'ping', data: '{}' },
        { event: 'message.delta', data: '{"text":"Hi"}' },
        { event: 'message.end', data: '{"messageId":"a_1","finishReason":"stop"}' },
      ));

      const events = await lastValueFrom(
        sendAiChatMessage('c_1', { content: 'Hello', clientMessageId: 'm_1' }).pipe(toArray()),
      );

      expect(events).toEqual([
        { type: 'message.start', messageId: 'a_1', role: 'assistant' },
        { type: 'message.delta', text: 'Hi' },
        { type: 'message.end', messageId: 'a_1', finishReason: 'stop' },
      ]);
      expect(apiMock.postEventStream$).toHaveBeenCalledWith(
        'api/chat/conversations/c_1/messages',
        { content: 'Hello', clientMessageId: 'm_1' },
      );
    });
  });

  it('cancelAiChatGeneration posts to the cancel endpoint', () => {
    cancelAiChatGeneration('c_1');

    expect(apiMock.post$).toHaveBeenCalledWith('api/chat/conversations/c_1/cancel', {});
  });

  it('clearAiChatMessages deletes the conversation messages', () => {
    clearAiChatMessages('c_1');

    expect(apiMock.delete$).toHaveBeenCalledWith('api/chat/conversations/c_1/messages');
  });
});
