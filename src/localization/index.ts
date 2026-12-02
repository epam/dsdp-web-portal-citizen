import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { getAppLanguage, getLanguageCookieDomain, loadLanguage } from '#shared/utils/common';
import { localesApi } from 'api';
import { APP_URL_PREFIX } from 'constants/routes';
import Cookies from 'js-cookie';
import { COOKIE_LANGUAGE } from '#shared/constants/common';
import { getPreviewLocale, isPreviewEnabled } from 'utils/previewMode';

const supportedLanguages = ENVIRONMENT_VARIABLES.supportedLanguages || [];
const localeUrlPrefix = APP_URL_PREFIX.startsWith('/') ? APP_URL_PREFIX.slice(1) : APP_URL_PREFIX;

if (supportedLanguages.length) {
  supportedLanguages.forEach((lng) => {
    loadLanguage(lng, localeUrlPrefix, i18n, localesApi);
  });
} else {
  loadLanguage(ENVIRONMENT_VARIABLES?.language, localeUrlPrefix, i18n, localesApi);
}

const languageDetector = new LanguageDetector();
languageDetector.addDetector({
  name: 'languageDetector',
  lookup() {
    // In preview mode the locale comes from the in-memory preview state, not a
    // persistent cookie — keeps preview ephemeral and avoids leaking the
    // editor's locale into real user sessions on the same origin.
    const previewLocale = getPreviewLocale();
    if (isPreviewEnabled() && previewLocale) {
      return previewLocale;
    }
    const appLanguage = getAppLanguage(ENVIRONMENT_VARIABLES.language, ENVIRONMENT_VARIABLES.supportedLanguages);
    return appLanguage;
  },
});

i18n
  .use(initReactI18next)
  .use(languageDetector)
  .init({
    defaultNS: 'pages',
    keySeparator: '.',
    interpolation: {
      escapeValue: false,
    },
    fallbackNS: 'form',
    react: {
      useSuspense: false,
      bindI18nStore: 'added',
    },
    detection: {
      order: ['languageDetector'],
      lookupCookie: COOKIE_LANGUAGE,
    },
  });

i18n.on('languageChanged', (lng) => {
  // Do not persist the language cookie while previewing — the preview locale is
  // held in memory only and must not outlive the iframe preview session.
  if (!isPreviewEnabled()) {
    const domain = getLanguageCookieDomain();
    Cookies.set(COOKIE_LANGUAGE, lng, { expires: 365, domain });
  }
  document.documentElement.setAttribute('lang', lng);
});

export default i18n;
