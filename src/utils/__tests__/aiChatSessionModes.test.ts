import {
  describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { loadAiChatSession, saveAiChatSession } from '../aiChatSession';

const environment = { ...ENVIRONMENT_VARIABLES };

describe('aiChatSession per mode', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = { ...environment };
  });

  it('does not resume the conversation of the other mode', () => {
    saveAiChatSession({ isOpen: true, isExpanded: false, conversationId: 'c_single' });

    global.ENVIRONMENT_VARIABLES = { ...environment, aiChatMode: 'conversation' };
    expect(loadAiChatSession().conversationId).toBeNull();

    saveAiChatSession({ isOpen: true, isExpanded: false, conversationId: 'c_conversation' });
    expect(loadAiChatSession().conversationId).toBe('c_conversation');
    expect(sessionStorage.getItem('aiChat.session.conversation')).not.toBeNull();

    global.ENVIRONMENT_VARIABLES = { ...environment };
    expect(loadAiChatSession().conversationId).toBe('c_single');
  });
});
