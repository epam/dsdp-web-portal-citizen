
import React from 'react';

import '@testing-library/jest-dom';

import { vi } from 'vitest';

import { configure } from '@testing-library/react';
import { OSDefaultLight } from '#web-components/styles';

vi.spyOn(global.console, 'warn').mockImplementation(() => vi.fn());
vi.spyOn(global.console, 'error').mockImplementation(() => vi.fn());

// Prevent third-party libs (formiojs, etc.) from making real XHR calls in jsdom.
// Without this, jsdom fires real HTTP requests that fail with AggregateError noise
// on stderr — bypassing the console.error spy above.
class NoopXHR extends EventTarget {
  static UNSENT = 0;
  static OPENED = 1;
  static HEADERS_RECEIVED = 2;
  static LOADING = 3;
  static DONE = 4;

  readyState = 0;
  status = 0;
  statusText = '';
  response = null;
  responseText = '';
  responseType = '';
  responseURL = '';
  withCredentials = false;
  timeout = 0;
  upload = new EventTarget();

  open() { this.readyState = 1; }
  send() {}
  abort() {}
  setRequestHeader() {}
  getResponseHeader() { return null; }
  getAllResponseHeaders() { return ''; }
  overrideMimeType() {}
}
vi.stubGlobal('XMLHttpRequest', NoopXHR);

// React dev mode re-throws errors through a fake DOM event (invokeGuardedCallbackDev)
// so error boundaries work. jsdom fires a window 'error' event; if nothing prevents it,
// jsdom emits to its internal virtual console — bypassing the console.error spy above.
// Calling preventDefault() marks the event as handled, which silences the virtual console.
window.addEventListener('error', (event) => { event.preventDefault(); });

// jsdom doesn't implement scrollTo — stub it to avoid virtual console noise
window.scrollTo = () => {};

configure({ testIdAttribute: 'data-xpath' });

vi.mock('react-i18next', () => {
  const t = (key) => key;
  const i18n = {
    language: 'en',
    options: { nsSeparator: ':' },
    t,
    getResourceBundle: vi.fn(),
    getFixedT: vi.fn(),
  };
  return {
    useTranslation: () => ({ t, i18n }),
    initReactI18next: { init: vi.fn(), type: '3rdParty' },
    // eslint-disable-next-line react/display-name
    withTranslation: () => (Component) => function withTranslation(props) {
      // eslint-disable-next-line react/jsx-props-no-spreading
      return <Component {...props} t={t} i18n={i18n} />;
    },
  };
});

vi.mock('@material-ui/core/styles', async (importOriginal) => {
  const styles = await importOriginal('@material-ui/core/styles');

  return {
    ...styles,
    makeStyles: (func) => {
      const theme = styles.createMuiTheme({
        colors: OSDefaultLight.colors,
        borders: OSDefaultLight.borders,
        typography: OSDefaultLight.typography,
        shadow: OSDefaultLight.shadow,
        flags: OSDefaultLight.flags,
      });
      return styles.makeStyles(func.bind(null, theme));
    },
  };
});

global.ENVIRONMENT_VARIABLES = {
  apiUrl: '',
  signWidgetUrl: '',
  supportedLanguages: ['en', 'uk'],
};

global.REGISTRY_ENVIRONMENT_VARIABLES = {
  supportEmail: '',
};

global.SETTINGS_VARIABLES = {
  siteKey: '',
};

global.REGISTRY_SETTINGS = {
  settings: {
    general: {
      title: '',
      titleFull: '',
    },
  },
};

global.APPLICATION_THEME = null;
