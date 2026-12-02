import {
  describe, it, expect, beforeEach, vi, afterEach,
} from 'vitest';
import { loadAiChatSession, saveAiChatSession } from '../aiChatSession';

const STORAGE_KEY = 'aiChat.session';
const EMPTY_SESSION = { isOpen: false, isExpanded: false, conversationId: null };

describe('aiChatSession', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns an empty session when nothing is stored', () => {
    expect(loadAiChatSession()).toEqual(EMPTY_SESSION);
  });

  it('saves and loads the session', () => {
    const session = { isOpen: true, isExpanded: true, conversationId: 'c_1' };
    saveAiChatSession(session);

    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '')).toEqual(session);
    expect(loadAiChatSession()).toEqual(session);
  });

  it('ignores stored values of the wrong type', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ isOpen: 'yes', isExpanded: 1, conversationId: 42 }));

    expect(loadAiChatSession()).toEqual(EMPTY_SESSION);
  });

  it('returns an empty session for malformed JSON', () => {
    sessionStorage.setItem(STORAGE_KEY, '{not json');

    expect(loadAiChatSession()).toEqual(EMPTY_SESSION);
  });

  it('does not throw when sessionStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(() => saveAiChatSession({ isOpen: true, isExpanded: false, conversationId: null })).not.toThrow();
  });
});
