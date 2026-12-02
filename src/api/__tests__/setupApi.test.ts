import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { of } from 'rxjs';
import { ajax, AjaxError } from 'rxjs/ajax';
import { ROUTES } from 'constants/routes';
import { customNavigate } from '#shared/utils/common';
import { Api } from '../setupApi';

vi.mock('rxjs/ajax', () => ({
  ajax: vi.fn(),
}));

vi.mock('#shared/utils/common', () => ({
  customNavigate: vi.fn(),
  getAppLanguage: vi.fn(() => 'en'),
}));

vi.mock('react-router', () => ({
  matchPath: vi.fn(),
}));

describe('setupApi', () => {
  let api: Api;
  const baseUrl = 'http://test.com';
  const headers = { 'Content-Type': 'application/json' };

  beforeEach(() => {
    vi.clearAllMocks();
    api = new Api(baseUrl, headers);
    (ajax as any).mockReturnValue(of({ response: {} }));
    global.ENVIRONMENT_VARIABLES = { language: 'en', supportedLanguages: ['en'] } as any;
  });

  afterEach(() => {
    delete (global as any).ENVIRONMENT_VARIABLES;
  });

  it('get$ calls ajax with correct params', () => {
    api.get$('test-url').subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: `${baseUrl}/test-url`,
      method: 'GET',
    }));
  });

  it('post$ calls ajax with correct params and body', () => {
    const body = { data: 'test' };
    api.post$('test-url', body).subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: `${baseUrl}/test-url`,
      method: 'POST',
      body,
    }));
  });

  it('put$ calls ajax with correct params and body', () => {
    const body = { data: 'test' };
    api.put$('test-url', body).subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: `${baseUrl}/test-url`,
      method: 'PUT',
      body,
    }));
  });

  it('delete$ calls ajax with correct params', () => {
    api.delete$('test-url').subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: `${baseUrl}/test-url`,
      method: 'DELETE',
    }));
  });

  it('errorInterceptor navigates to login on 401 for non-public routes', () => {
    const error = { status: 401 } as AjaxError;

    // Simulate non-public route
    Object.defineProperty(window, 'location', {
      value: { pathname: '/private' },
      writable: true,
    });

    api.errorInterceptor(error).subscribe({
      error: (err) => {
        expect(err).toBe(error);
      },
    });

    expect(customNavigate).toHaveBeenCalledWith(ROUTES.HOME, expect.any(Object));
  });
});
