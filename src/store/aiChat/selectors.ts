import { createSelector } from 'reselect';
import { RootState } from 'store/rootReducer';
import { createAsyncActionIsLoadingSelector } from 'store/asyncAction';
import { selectCurrentUserAuthenticated } from 'store/currentUser';
import { loadAiChatHistoryRequest } from './slice';

// Chatting is for signed-in users; guests see a sign-in prompt instead
export const selectAiChatIsAvailable = selectCurrentUserAuthenticated;

const selectAiChatState = (state: RootState) => state.aiChat;

export const selectAiChatIsOpen = createSelector(selectAiChatState, (aiChat) => aiChat.isOpen);
export const selectAiChatIsExpanded = createSelector(selectAiChatState, (aiChat) => aiChat.isExpanded);
export const selectAiChatConversationId = createSelector(selectAiChatState, (aiChat) => aiChat.conversationId);
export const selectAiChatMessages = createSelector(selectAiChatState, (aiChat) => aiChat.messages);
export const selectAiChatStatus = createSelector(selectAiChatState, (aiChat) => aiChat.status);
export const selectAiChatIsOffline = createSelector(selectAiChatStatus, (status) => status === 'offline');
export const selectAiChatIsHistoryLoaded = createSelector(selectAiChatState, (aiChat) => aiChat.isHistoryLoaded);
export const selectAiChatIsGenerating = createSelector(selectAiChatState, (aiChat) => aiChat.generation !== null);

// The typing indicator shows from sending until the first token of the answer arrives
export const selectAiChatIsAwaitingFirstToken = createSelector(selectAiChatState, ({ generation, messages }) => {
  if (!generation) {
    return false;
  }
  const assistantMessage = messages.find(({ id }) => id === generation.assistantMessageId);
  return !assistantMessage?.content;
});

export const selectAiChatIsHistoryLoading = createAsyncActionIsLoadingSelector(loadAiChatHistoryRequest.type);
