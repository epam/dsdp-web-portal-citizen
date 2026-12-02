import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { of } from 'rxjs';
import { ajax } from 'rxjs/ajax';

vi.mock('rxjs/ajax', () => ({
  ajax: vi.fn(),
}));

describe('user api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (ajax as any).mockReturnValue(of({ response: {} }));
  });

  it('login calls the home endpoint', async () => {
    const { login } = await import('../user');
    login().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('home'),
      method: 'GET',
    }));
  });

  it('getInfo calls the userinfo endpoint when SIMULATE_401 is false', async () => {
    const { getInfo } = await import('../user');
    getInfo().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/userinfo'),
      method: 'GET',
    }));
  });

  it('getInfo returns 401 error when SIMULATE_401 is true', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_STRAPI_LOCAL', 'true');
    const { getInfo } = await import('../user');
    let errorStatus: number | undefined;
    getInfo().subscribe({
      error: (err) => { errorStatus = err.status; },
    });
    expect(errorStatus).toBe(401);
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
