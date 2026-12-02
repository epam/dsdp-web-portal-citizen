export const AI_CHAT_MODE = {
  single: 'single',
  conversation: 'conversation',
} as const;

export type AiChatMode = typeof AI_CHAT_MODE[keyof typeof AI_CHAT_MODE];

// Mode of new AI chat conversations, from aiChatMode in environment.js. single: every question is
// answered on its own; conversation: the assistant keeps the context and can show the citizen's
// documents. No key or any other value keeps single, the behaviour before the modes existed
export const getAiChatMode = (): AiChatMode => (
  ENVIRONMENT_VARIABLES?.aiChatMode === AI_CHAT_MODE.conversation
    ? AI_CHAT_MODE.conversation
    : AI_CHAT_MODE.single
);
