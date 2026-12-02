import { AI_CHAT_MODE, getAiChatMode } from './aiChatMode';

// Keeps the AI chat open/closed and expanded state and the conversation id across page reloads within a tab.
// One session per mode: after aiChatMode changes, the conversation of the other mode is not resumed
const STORAGE_KEY = 'aiChat.session';
const storageKey = () => (getAiChatMode() === AI_CHAT_MODE.single ? STORAGE_KEY : `${STORAGE_KEY}.${getAiChatMode()}`);

interface AiChatSession {
  isOpen: boolean;
  isExpanded: boolean;
  conversationId: string | null;
}

const EMPTY_SESSION: AiChatSession = { isOpen: false, isExpanded: false, conversationId: null };

export const loadAiChatSession = (): AiChatSession => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey()) ?? 'null') as Partial<AiChatSession> | null;
    return {
      isOpen: stored?.isOpen === true,
      isExpanded: stored?.isExpanded === true,
      conversationId: typeof stored?.conversationId === 'string' ? stored.conversationId : null,
    };
  } catch {
    return EMPTY_SESSION;
  }
};

export const saveAiChatSession = (session: AiChatSession) => {
  try {
    sessionStorage.setItem(storageKey(), JSON.stringify(session));
  } catch {
    // sessionStorage may be blocked (private mode, cross-origin iframe) — the chat then resets on reload
  }
};
