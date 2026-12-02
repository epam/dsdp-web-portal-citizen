const PREVIEW_FLAG_QUERY_PARAM = 'preview';
const PREVIEW_STATUS_QUERY_PARAM = 'status';
const PREVIEW_LOCALE_QUERY_PARAM = 'locale';
const PREVIEW_TOKEN_QUERY_PARAM = 'previewToken';

const PREVIEW_SESSION_KEY = 'strapi.preview.enabled';
const PREVIEW_STATUS_SESSION_KEY = 'strapi.preview.status';
const PREVIEW_LOCALE_SESSION_KEY = 'strapi.preview.locale';
const PREVIEW_TOKEN_SESSION_KEY = 'strapi.preview.token';

const PREVIEW_QUERY_PARAMS_TO_CLEAN = [
  PREVIEW_FLAG_QUERY_PARAM,
  PREVIEW_STATUS_QUERY_PARAM,
  PREVIEW_LOCALE_QUERY_PARAM,
  PREVIEW_TOKEN_QUERY_PARAM,
];

type PreviewStatus = 'draft' | 'published';

interface PreviewState {
  enabled: boolean;
  status: PreviewStatus;
  locale: string | null;
  token: string | null;
}

const trySessionGet = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const trySessionSet = (key: string, value: string): void => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // sessionStorage may be blocked in cross-origin iframes — ignore
  }
};

// Writes the value, or clears the key when there is none. The clear is not
// optional: a locale or token left behind by an earlier preview load must not
// survive into the next one, or it gets served as though it were current.
const trySessionSetOrRemove = (key: string, value: string | null): void => {
  try {
    if (value === null) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, value);
    }
  } catch {
    // sessionStorage may be blocked in cross-origin iframes — ignore
  }
};

const parsePreviewStatus = (value: string | null): PreviewStatus => {
  return value === 'published' ? 'published' : 'draft';
};

export const isPreviewModeRequested = (url: string = window.location.href) => {
  const currentUrl = new URL(url);
  return currentUrl.searchParams.get(PREVIEW_FLAG_QUERY_PARAM) === 'true';
};

const readPreviewStateFromUrl = (): PreviewState | null => {
  if (!isPreviewModeRequested()) {
    return null;
  }

  const params = new URL(window.location.href).searchParams;

  return {
    enabled: true,
    status: parsePreviewStatus(params.get(PREVIEW_STATUS_QUERY_PARAM)),
    locale: params.get(PREVIEW_LOCALE_QUERY_PARAM),
    token: params.get(PREVIEW_TOKEN_QUERY_PARAM),
  };
};

// In-memory state is the primary store for preview mode. It is always accessible
// regardless of browser third-party storage restrictions that can block
// sessionStorage inside cross-origin iframes (e.g. Safari ITP, Chrome
// "Block third-party cookies").
//
// Resolved here at module evaluation rather than inside initializePreviewMode():
// i18n's language detector (localization/index.ts) reads the preview locale while
// its own module graph is still evaluating, which happens before any entry-point
// code can run. Deferring it left the detector reading the *previous* load's
// locale out of sessionStorage while CMS requests used the current one — two
// different locales rendering on the same page.
const memoryState: PreviewState | null = readPreviewStateFromUrl();

// Mirrors the already-resolved in-memory state into sessionStorage and strips the
// preview params from the address bar. memoryState is resolved at module load
// (see readPreviewStateFromUrl above), so consumers never depend on this having
// run first.
export const initializePreviewMode = () => {
  if (memoryState === null) {
    return;
  }

  const { status, locale, token } = memoryState;

  // Secondary: sessionStorage (best-effort, survives same-frame soft navigations).
  // locale/token are written-or-cleared so a stale value from an earlier preview
  // load can never be mistaken for the current one.
  trySessionSet(PREVIEW_SESSION_KEY, 'true');
  trySessionSet(PREVIEW_STATUS_SESSION_KEY, status);
  trySessionSetOrRemove(PREVIEW_LOCALE_SESSION_KEY, locale);
  trySessionSetOrRemove(PREVIEW_TOKEN_SESSION_KEY, token);

  // The preview locale is served to i18n from in-memory state via the language
  // detector (see localization/index.ts) — deliberately NOT persisted to a
  // cookie, so an ephemeral iframe preview never mutates the language for real
  // users on the same origin.

  const currentUrl = new URL(window.location.href);
  PREVIEW_QUERY_PARAMS_TO_CLEAN.forEach((param) => {
    currentUrl.searchParams.delete(param);
  });

  window.history.replaceState({}, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
};

export const isPreviewEnabled = () => {
  if (memoryState !== null) {
    return memoryState.enabled;
  }
  return trySessionGet(PREVIEW_SESSION_KEY) === 'true';
};

export const isDraftPreviewEnabled = () => {
  if (memoryState !== null) {
    return memoryState.enabled && memoryState.status !== 'published';
  }
  return isPreviewEnabled() && trySessionGet(PREVIEW_STATUS_SESSION_KEY) !== 'published';
};

export const getPreviewLocale = () => {
  if (!isPreviewEnabled()) {
    return null;
  }
  if (memoryState !== null) {
    return memoryState.locale;
  }
  return trySessionGet(PREVIEW_LOCALE_SESSION_KEY);
};

export const getPreviewToken = () => {
  if (memoryState !== null) {
    return memoryState.token;
  }
  return trySessionGet(PREVIEW_TOKEN_SESSION_KEY);
};
