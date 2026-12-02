import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { lastValueFrom, of } from 'rxjs';
import { api } from '..';
import { createAiChatConversation, getAiChatHealth, getLatestAiChatConversationId } from '../aiChat';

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
const environment = { ...ENVIRONMENT_VARIABLES };

const conversations = [
  { id: 'c_old', updatedAt: '2026-11-20T10:00:00Z' },
  { id: 'c_single', mode: 'single', updatedAt: '2026-11-21T10:00:00Z' },
  { id: 'c_conversation', mode: 'conversation', updatedAt: '2026-11-22T10:00:00Z' },
];

describe('aiChat api in the conversation mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.ENVIRONMENT_VARIABLES = { ...environment, aiChatMode: 'conversation' };
  });

  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = { ...environment };
  });

  it('asks for the health of the conversation mode', async () => {
    apiMock.get$.mockReturnValue(ajaxResponse({ status: 'online', mode: 'conversation' }));

    await lastValueFrom(getAiChatHealth());

    expect(apiMock.get$).toHaveBeenCalledWith('api/chat/health?mode=conversation');
  });

  it('creates a conversation in the conversation mode', async () => {
    apiMock.post$.mockReturnValue(ajaxResponse({ conversationId: 'c_1', mode: 'conversation' }));

    await expect(lastValueFrom(createAiChatConversation()))
      .resolves.toEqual({ conversationId: 'c_1', mode: 'conversation' });
    expect(apiMock.post$).toHaveBeenCalledWith('api/chat/conversations', { mode: 'conversation' });
  });

  it('fails when the backend creates a conversation of another mode', async () => {
    // a backend without the modes ignores the body and answers without mode
    apiMock.post$.mockReturnValue(ajaxResponse({ conversationId: 'c_1' }));

    await expect(lastValueFrom(createAiChatConversation())).rejects.toThrow('Unexpected AI chat API response');
  });

  it('resumes only a conversation of the same mode', async () => {
    apiMock.get$.mockReturnValue(ajaxResponse(conversations));

    await expect(lastValueFrom(getLatestAiChatConversationId())).resolves.toBe('c_conversation');
  });
});

describe('aiChat api in the single mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps the requests as before the modes', async () => {
    apiMock.get$.mockReturnValue(ajaxResponse({ status: 'online' }));
    apiMock.post$.mockReturnValue(ajaxResponse({ conversationId: 'c_1' }));

    await lastValueFrom(getAiChatHealth());
    await lastValueFrom(createAiChatConversation());

    expect(apiMock.get$).toHaveBeenCalledWith('api/chat/health');
    expect(apiMock.post$).toHaveBeenCalledWith('api/chat/conversations', {});
  });

  it('treats conversations without mode as single', async () => {
    apiMock.get$.mockReturnValue(ajaxResponse(conversations.filter((c) => c.id !== 'c_single')));

    await expect(lastValueFrom(getLatestAiChatConversationId())).resolves.toBe('c_old');
  });
});
