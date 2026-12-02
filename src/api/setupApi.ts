import { Observable, throwError } from 'rxjs';
import { ajax, AjaxError } from 'rxjs/ajax';
import { catchError } from 'rxjs/operators';
import Cookies from 'js-cookie';
import { v4 as uuidv4 } from 'uuid';
import { PUBLIC_ROUTES, ROUTES } from 'constants/routes';
import { customNavigate, getAppLanguage } from '#shared/utils/common';
import { matchPath } from 'react-router';
import { parseServerSentEvents, ServerSentEvent } from 'utils/parseServerSentEvents';
import { EventStreamError } from './eventStreamError';

const CSRF_TOKEN = 'XSRF-TOKEN';
interface ApiInterface {
  baseUrl: string;
  headers: Record<string, string>;
}

type RequestBody<T = Record<string, unknown> | Array<unknown>> = T;
export class Api implements ApiInterface {
  baseUrl = '';

  headers: Record<string, string> = {};

  constructor(baseUrl: string, headers: Record<string, string>) {
    this.baseUrl = baseUrl;
    this.headers = headers;
  }

  protected getHttpHeaders(): Record<string, string> {
    return {
      ...this.headers,
      'Accept-Language': getAppLanguage(ENVIRONMENT_VARIABLES.language, ENVIRONMENT_VARIABLES.supportedLanguages),
    };
  }

  private static redirectIfUnauthorized(status: number) {
    const isPublicRoute = PUBLIC_ROUTES.some(
      (route) => matchPath(route, window.location.pathname),
    );
    if (status === 401 && !isPublicRoute) {
      customNavigate(ROUTES.HOME, {
        state: {
          apiStatus: 401,
          forceLeave: true,
        },
      });
    }
  }

  // eslint-disable-next-line class-methods-use-this
  errorInterceptor = (response: AjaxError): Observable<never> => {
    Api.redirectIfUnauthorized(response.status);

    return throwError(response);
  };

  get$<T = unknown>(appendixUrl: string, headers: Record<string, string> = {}) {
    return ajax<T>({
      url: `${this.baseUrl}/${appendixUrl}`,
      headers: { ...this.getHttpHeaders(), ...headers },
      method: 'GET',
      withCredentials: true,
    }).pipe(
      catchError(this.errorInterceptor),
    );
  }

  getText$(appendixUrl: string, headers: Record<string, string> = {}) {
    return ajax<string>({
      url: `${this.baseUrl}/${appendixUrl}`,
      headers: { ...this.getHttpHeaders(), ...headers },
      method: 'GET',
      responseType: 'text',
      withCredentials: true,
    }).pipe(
      catchError(this.errorInterceptor),
    );
  }

  private setCsrfToken() {
    if (!Cookies.get(CSRF_TOKEN)) {
      Cookies.set(CSRF_TOKEN, uuidv4());
    }
  }

  post$<T = unknown>(appendixUrl: string, body: RequestBody) {
    this.setCsrfToken();

    return ajax<T>({
      url: `${this.baseUrl}/${appendixUrl}`,
      headers: {
        ...this.getHttpHeaders(),
        [`X-${CSRF_TOKEN}`]: Cookies.get(CSRF_TOKEN),
      },
      body,
      method: 'POST',
      withCredentials: true,
    }).pipe(
      catchError(this.errorInterceptor),
    );
  }

  /**
   * POST that reads a text/event-stream response as it arrives. rxjs/ajax buffers the whole
   * body, so this uses fetch with a ReadableStream. Unsubscribing aborts the request.
   * Fails with an EventStreamError carrying the HTTP status for non-2xx or non-event-stream responses.
   */
  postEventStream$(appendixUrl: string, body: RequestBody): Observable<ServerSentEvent> {
    this.setCsrfToken();

    return new Observable<ServerSentEvent>((subscriber) => {
      const controller = new AbortController();

      const read = async () => {
        const response = await fetch(`${this.baseUrl}/${appendixUrl}`, {
          method: 'POST',
          headers: {
            ...this.getHttpHeaders(),
            Accept: 'text/event-stream',
            [`X-${CSRF_TOKEN}`]: Cookies.get(CSRF_TOKEN) ?? '',
          },
          body: JSON.stringify(body),
          credentials: 'include',
          signal: controller.signal,
        });

        const isEventStream = response.headers.get('Content-Type')?.includes('text/event-stream');
        if (!response.ok || !response.body || !isEventStream) {
          Api.redirectIfUnauthorized(response.status);
          const errorBody = await response.json().catch(() => null);
          throw new EventStreamError(response.status, errorBody);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let chunk = await reader.read();
        while (!chunk.done) {
          buffer += decoder.decode(chunk.value, { stream: true });
          const { events, rest } = parseServerSentEvents(buffer);
          buffer = rest;
          events.forEach((event) => subscriber.next(event));
          // eslint-disable-next-line no-await-in-loop
          chunk = await reader.read();
        }
        const { events } = parseServerSentEvents(`${buffer}${decoder.decode()}\n\n`);
        events.forEach((event) => subscriber.next(event));
      };

      read()
        .then(() => subscriber.complete())
        .catch((error) => {
          if (!controller.signal.aborted) {
            subscriber.error(error);
          }
        });

      return () => controller.abort();
    });
  }

  put$<T = unknown>(appendixUrl: string, body: Record<string, unknown>) {
    this.setCsrfToken();

    return ajax<T>({
      url: `${this.baseUrl}/${appendixUrl}`,
      headers: {
        ...this.getHttpHeaders(),
        [`X-${CSRF_TOKEN}`]: Cookies.get(CSRF_TOKEN),
      },
      body,
      method: 'PUT',
      withCredentials: true,
    }).pipe(
      catchError(this.errorInterceptor),
    );
  }

  delete$<T = unknown>(appendixUrl: string) {
    this.setCsrfToken();

    return ajax<T>({
      url: `${this.baseUrl}/${appendixUrl}`,
      headers: {
        ...this.getHttpHeaders(),
        [`X-${CSRF_TOKEN}`]: Cookies.get(CSRF_TOKEN),
      },
      method: 'DELETE',
      withCredentials: true,
    }).pipe(
      catchError(this.errorInterceptor),
    );
  }
}
