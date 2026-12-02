import { Observable } from 'rxjs';
import { AjaxResponse } from 'rxjs/ajax';
import { filter, map } from 'rxjs/operators';
import maxBy from 'lodash/maxBy';
import sortBy from 'lodash/sortBy';
import { AI_CHAT_API_APPENDIX } from 'constants/baseUrl';
import { AI_CHAT_MODE, AiChatMode, getAiChatMode } from 'utils/aiChatMode';
import { ServerSentEvent } from 'utils/parseServerSentEvents';
import { api } from '.';

type AiChatMessageRole = 'user' | 'assistant' | 'system';
type AiChatMessageStatus = 'pending' | 'streaming' | 'done' | 'error' | 'cancelled';

export interface AiChatError {
  code: string;
  message: string;
  retryable?: boolean;
  status?: number;
}

export interface AiChatMessage {
  id: string;
  conversationId: string;
  role: AiChatMessageRole;
  content: string; // markdown
  status: AiChatMessageStatus;
  createdAt: string;
  // Id the client sent with a user message; the server deduplicates retries by it
  clientMessageId?: string;
  error?: AiChatError;
}

interface AiChatMessagePage {
  messages: AiChatMessage[];
  hasMore: boolean;
}

export interface AiChatConversation {
  conversationId: string;
  mode?: AiChatMode;
}

interface AiChatConversationSummary {
  id: string;
  updatedAt: string;
  // Missing in conversations created before the modes existed: they are single
  mode?: AiChatMode;
}

export interface AiChatHealth {
  status: 'online' | 'offline';
}

export interface AiChatSendMessagePayload {
  content: string;
  clientMessageId: string;
}

export interface AiChatRetryPayload extends AiChatSendMessagePayload {
  // Local id of the failed message in the chat
  messageId: string;
}

export type AiChatStreamEvent =
  | { type: 'message.start'; messageId: string; role: AiChatMessageRole }
  | { type: 'message.delta'; text: string }
  | { type: 'message.end'; messageId: string; finishReason: string }
  | ({ type: 'error' } & AiChatError);

const AI_CHAT_HISTORY_LIMIT = 50;

const STREAM_EVENT_TYPES: ReadonlyArray<AiChatStreamEvent['type']> = [
  'message.start', 'message.delta', 'message.end', 'error',
];

const toStreamEvent = ({ event, data }: ServerSentEvent): AiChatStreamEvent | null => {
  if (!STREAM_EVENT_TYPES.includes(event as AiChatStreamEvent['type'])) {
    return null;
  }
  return { ...JSON.parse(data), type: event } as AiChatStreamEvent;
};

const conversationUrl = (conversationId: string) => (
  `${AI_CHAT_API_APPENDIX}/conversations/${encodeURIComponent(conversationId)}`
);

// A missing route can still answer 200 with the portal's index.html (SPA fallback), which rxjs/ajax
// turns into a null body — treat anything that isn't the expected JSON as a failed request
const expectResponse = <T>(isValid: (response: unknown) => boolean) => map(({ response }: AjaxResponse<unknown>) => {
  if (!isValid(response)) {
    throw new Error('Unexpected AI chat API response');
  }
  return response as T;
});

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

// The single mode is the backend default, so its requests carry no mode and stay as they were
const isConversationMode = (mode: AiChatMode) => mode === AI_CHAT_MODE.conversation;

// Online/Offline of the assistant in the given mode
export const getAiChatHealth = (mode: AiChatMode = getAiChatMode()): Observable<AiChatHealth> => api
  .get$(`${AI_CHAT_API_APPENDIX}/health${isConversationMode(mode) ? `?mode=${mode}` : ''}`)
  .pipe(expectResponse<AiChatHealth>((response) => isObject(response) && typeof response.status === 'string'));

// A backend without the modes ignores the requested mode and creates a single conversation: in the
// conversation mode that is an error, not a silent fallback to answers without context
export const createAiChatConversation = (mode: AiChatMode = getAiChatMode()): Observable<AiChatConversation> => api
  .post$(`${AI_CHAT_API_APPENDIX}/conversations`, isConversationMode(mode) ? { mode } : {})
  .pipe(expectResponse<AiChatConversation>(
    (response) => isObject(response) && typeof response.conversationId === 'string'
      && (!isConversationMode(mode) || response.mode === mode),
  ));

// Most recently updated conversation of the signed-in user in the given mode, or null when there is none
export const getLatestAiChatConversationId = (mode: AiChatMode = getAiChatMode()): Observable<string | null> => api
  .get$(`${AI_CHAT_API_APPENDIX}/conversations`)
  .pipe(
    expectResponse<AiChatConversationSummary[]>(Array.isArray),
    map((conversations) => maxBy(
      conversations.filter((conversation) => (conversation.mode ?? AI_CHAT_MODE.single) === mode),
      'updatedAt',
    )?.id ?? null),
  );

export const getAiChatMessages = (conversationId: string): Observable<AiChatMessage[]> => api
  .get$(`${conversationUrl(conversationId)}/messages?limit=${AI_CHAT_HISTORY_LIMIT}`)
  .pipe(
    expectResponse<AiChatMessagePage>((response) => isObject(response) && Array.isArray(response.messages)),
    map(({ messages }) => sortBy(messages, 'createdAt')),
  );

export const sendAiChatMessage = (
  conversationId: string,
  payload: AiChatSendMessagePayload,
): Observable<AiChatStreamEvent> => api
  .postEventStream$(`${conversationUrl(conversationId)}/messages`, { ...payload })
  .pipe(
    map(toStreamEvent),
    filter((event): event is AiChatStreamEvent => event !== null),
  );

export const cancelAiChatGeneration = (conversationId: string) => api
  .post$(`${conversationUrl(conversationId)}/cancel`, {});

export const clearAiChatMessages = (conversationId: string) => api
  .delete$(`${conversationUrl(conversationId)}/messages`);
