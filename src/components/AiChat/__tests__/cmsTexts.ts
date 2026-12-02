import type { CmsAiChatContent } from 'api/cms';

// AI chat texts as the CMS returns them, shared by the chat tests
export const AI_CHAT_CMS_TEXTS: CmsAiChatContent = {
  id: 1,
  documentId: 'doc_1',
  title: 'Helper',
  launcherLabel: 'Ask Helper',
  guestMessage: 'Please [sign up](/onboarding) first.',
  emptyTitle: 'Hi there',
  emptyDescription: 'Ask me about services.',
  placeholder: 'Type a question',
  guestPlaceholder: 'Sign in first',
};
