import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';

const PREVIEW_URL = 'https://portal.example.com/service-catalog'
  + '?preview=true&status=draft&locale=az&previewToken=fresh-token';

const setLocation = (href: string) => {
  const url = new URL(href);
  Object.defineProperty(window, 'location', {
    writable: true,
    value: {
      href, origin: url.origin, pathname: url.pathname, search: url.search, hash: url.hash,
    },
  });
};

describe('previewMode', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    sessionStorage.clear();
    setLocation('https://portal.example.com/');
  });

  it('is not enabled when the URL has no preview flag', async () => {
    setLocation('https://portal.example.com/service-catalog');

    const { isPreviewEnabled } = await import('../previewMode');

    expect(isPreviewEnabled()).toBe(false);
  });

  // This is the regression case for the "half the page loads in the wrong locale"
  // bug: the state must be readable immediately on import, because i18n's language
  // detector reads it while its own module graph is still evaluating — before
  // index.tsx gets a chance to call initializePreviewMode().
  it('resolves preview state from the URL at import time, before initializePreviewMode runs', async () => {
    setLocation(PREVIEW_URL);

    const {
      isPreviewEnabled, isDraftPreviewEnabled, getPreviewLocale, getPreviewToken,
    } = await import('../previewMode');

    expect(isPreviewEnabled()).toBe(true);
    expect(isDraftPreviewEnabled()).toBe(true);
    expect(getPreviewLocale()).toBe('az');
    expect(getPreviewToken()).toBe('fresh-token');
  });

  it('prefers the URL locale over a stale locale left in sessionStorage by a previous preview load', async () => {
    sessionStorage.setItem('strapi.preview.enabled', 'true');
    sessionStorage.setItem('strapi.preview.locale', 'en');
    setLocation('https://portal.example.com/?preview=true&status=draft&locale=az&previewToken=fresh-token');

    const { getPreviewLocale } = await import('../previewMode');

    expect(getPreviewLocale()).toBe('az');
  });

  it('falls back to sessionStorage when the current load has no preview params (soft navigation)', async () => {
    sessionStorage.setItem('strapi.preview.enabled', 'true');
    sessionStorage.setItem('strapi.preview.status', 'draft');
    sessionStorage.setItem('strapi.preview.locale', 'az');
    sessionStorage.setItem('strapi.preview.token', 'carried-token');
    setLocation('https://portal.example.com/service-catalog');

    const {
      isPreviewEnabled, isDraftPreviewEnabled, getPreviewLocale, getPreviewToken,
    } = await import('../previewMode');

    expect(isPreviewEnabled()).toBe(true);
    expect(isDraftPreviewEnabled()).toBe(true);
    expect(getPreviewLocale()).toBe('az');
    expect(getPreviewToken()).toBe('carried-token');
  });

  it('does not enable draft preview when status is published', async () => {
    setLocation('https://portal.example.com/?preview=true&status=published&locale=en');

    const { isDraftPreviewEnabled } = await import('../previewMode');

    expect(isDraftPreviewEnabled()).toBe(false);
  });

  it('mirrors state into sessionStorage and strips preview params from the address bar', async () => {
    setLocation(PREVIEW_URL);
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    const { initializePreviewMode } = await import('../previewMode');
    initializePreviewMode();

    expect(sessionStorage.getItem('strapi.preview.enabled')).toBe('true');
    expect(sessionStorage.getItem('strapi.preview.status')).toBe('draft');
    expect(sessionStorage.getItem('strapi.preview.locale')).toBe('az');
    expect(sessionStorage.getItem('strapi.preview.token')).toBe('fresh-token');
    expect(replaceStateSpy).toHaveBeenCalledWith({}, '', expect.not.stringContaining('preview'));
  });

  it('does nothing when initializePreviewMode is called outside preview mode', async () => {
    setLocation('https://portal.example.com/service-catalog');
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    const { initializePreviewMode } = await import('../previewMode');
    initializePreviewMode();

    expect(sessionStorage.length).toBe(0);
    expect(replaceStateSpy).not.toHaveBeenCalled();
  });

  // A stale token must never outlive the load it belonged to — otherwise an
  // expired preview token from an earlier session gets replayed as if current.
  it('clears a previously stored locale and token when the new preview load carries none', async () => {
    sessionStorage.setItem('strapi.preview.locale', 'az');
    sessionStorage.setItem('strapi.preview.token', 'stale-token');
    setLocation('https://portal.example.com/?preview=true&status=published');

    const { initializePreviewMode } = await import('../previewMode');
    initializePreviewMode();

    expect(sessionStorage.getItem('strapi.preview.locale')).toBeNull();
    expect(sessionStorage.getItem('strapi.preview.token')).toBeNull();
  });

  it('getPreviewLocale returns null when preview mode is not enabled', async () => {
    setLocation('https://portal.example.com/service-catalog');

    const { getPreviewLocale } = await import('../previewMode');

    expect(getPreviewLocale()).toBeNull();
  });
});
