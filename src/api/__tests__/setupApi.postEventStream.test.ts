import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { lastValueFrom } from 'rxjs';
import { toArray } from 'rxjs/operators';
import { matchPath } from 'react-router';
import { customNavigate } from '#shared/utils/common';
import { ROUTES } from 'constants/routes';
import { Api } from '../setupApi';
import { EventStreamError } from '../eventStreamError';

vi.mock('#shared/utils/common', () => ({
  customNavigate: vi.fn(),
  getAppLanguage: vi.fn(() => 'en'),
}));

vi.mock('react-router', () => ({
  matchPath: vi.fn(),
}));

const encoder = new TextEncoder();

const streamResponse = (chunks: string[], overrides: Record<string, unknown> = {}) => {
  let index = 0;
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'text/event-stream; charset=utf-8' },
    body: {
      getReader: () => ({
        read: async () => {
          if (index < chunks.length) {
            const value = encoder.encode(chunks[index]);
            index += 1;
            return { done: false, value };
          }
          return { done: true, value: undefined };
        },
      }),
    },
    json: async () => null,
    ...overrides,
  };
};

describe('Api.postEventStream$', () => {
  const fetchMock = vi.fn();
  let api: Api;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
    global.ENVIRONMENT_VARIABLES = { language: 'en', supportedLanguages: ['en'] } as typeof ENVIRONMENT_VARIABLES;
    api = new Api('http://test.com', { 'Content-Type': 'application/json' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the body and emits events split across chunks', async () => {
    fetchMock.mockResolvedValue(streamResponse([
      'event: message.delta\ndata: {"text":"Hel',
      'lo"}\n\nevent: message.end\ndata: {}',
    ]));

    const events = await lastValueFrom(api.postEventStream$('api/chat/x', { content: 'Hi' }).pipe(toArray()));

    expect(events).toEqual([
      { event: 'message.delta', data: '{"text":"Hello"}' },
      { event: 'message.end', data: '{}' },
    ]);
    expect(fetchMock).toHaveBeenCalledWith('http://test.com/api/chat/x', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ content: 'Hi' }),
      credentials: 'include',
      headers: expect.objectContaining({
        Accept: 'text/event-stream',
        'Accept-Language': 'en',
        'X-XSRF-TOKEN': expect.any(String),
      }),
    }));
  });

  it('emits each event as soon as its chunk arrives, not when the stream ends', async () => {
    const pendingReads: Array<(chunk: { done: boolean; value?: Uint8Array }) => void> = [];
    fetchMock.mockResolvedValue(streamResponse([], {
      body: {
        getReader: () => ({
          read: () => new Promise((resolve) => { pendingReads.push(resolve); }),
        }),
      },
    }));
    const received: string[] = [];
    const sendChunk = async (text: string) => {
      await vi.waitFor(() => expect(pendingReads).toHaveLength(1));
      pendingReads.shift()?.({ done: false, value: encoder.encode(text) });
    };

    const subscription = api.postEventStream$('api/chat', {}).subscribe(({ data }) => received.push(data));

    await sendChunk('event: message.delta\ndata: Hel\n\n');
    await vi.waitFor(() => expect(received).toEqual(['Hel']));
    await sendChunk('event: message.delta\ndata: lo\n\n');
    await vi.waitFor(() => expect(received).toEqual(['Hel', 'lo']));
    subscription.unsubscribe();
  });

  it('fails with the status and JSON body of an error response', async () => {
    fetchMock.mockResolvedValue(streamResponse([], {
      ok: false,
      status: 409,
      headers: { get: () => 'application/json' },
      json: async () => ({ code: 'CONVERSATION_BUSY', message: 'Busy' }),
    }));

    const error = await lastValueFrom(api.postEventStream$('api/chat/x', {})).catch((e) => e);

    expect(error).toBeInstanceOf(EventStreamError);
    expect(error).toMatchObject({ status: 409, response: { code: 'CONVERSATION_BUSY', message: 'Busy' } });
  });

  it('fails when a 200 response is not an event stream', async () => {
    fetchMock.mockResolvedValue(streamResponse([], {
      headers: { get: () => 'text/html' },
      json: async () => { throw new Error('not json'); },
    }));

    const error = await lastValueFrom(api.postEventStream$('api/chat/x', {})).catch((e) => e);

    expect(error).toMatchObject({ status: 200, response: null });
  });

  it('redirects home on 401 outside public routes', async () => {
    vi.mocked(matchPath).mockReturnValue(null);
    fetchMock.mockResolvedValue(streamResponse([], { ok: false, status: 401 }));

    await lastValueFrom(api.postEventStream$('api/chat/x', {})).catch(() => null);

    expect(customNavigate).toHaveBeenCalledWith(ROUTES.HOME, expect.objectContaining({
      state: expect.objectContaining({ apiStatus: 401 }),
    }));
  });

  it('aborts the request on unsubscribe without emitting an error', async () => {
    let signal: AbortSignal | undefined;
    fetchMock.mockImplementation((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      signal = init.signal ?? undefined;
      signal?.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    const onError = vi.fn();

    const subscription = api.postEventStream$('api/chat/x', {}).subscribe({ error: onError });
    subscription.unsubscribe();
    await Promise.resolve();

    expect(signal?.aborted).toBe(true);
    expect(onError).not.toHaveBeenCalled();
  });
});
