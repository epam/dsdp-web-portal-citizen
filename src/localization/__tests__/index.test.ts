import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';
import Cookies from 'js-cookie';
import { getAppLanguage, getLanguageCookieDomain } from '#shared/utils/common';
import { getPreviewLocale, isPreviewEnabled } from 'utils/previewMode';

const detectors: Record<string, { lookup: () => string | null }> = {};
let languageChangedHandler: ((lng: string) => void) | undefined;

vi.mock('js-cookie', () => ({
  default: { set: vi.fn(), get: vi.fn() },
}));

vi.mock('#shared/utils/common', () => ({
  getAppLanguage: vi.fn(() => 'en'),
  getLanguageCookieDomain: vi.fn(() => 'example.com'),
  loadLanguage: vi.fn(() => Promise.resolve()),
}));

vi.mock('api', () => ({
  localesApi: {},
}));

vi.mock('utils/previewMode', () => ({
  getPreviewLocale: vi.fn(() => null),
  isPreviewEnabled: vi.fn(() => false),
}));

vi.mock('i18next', () => ({
  default: {
    use: vi.fn().mockReturnThis(),
    init: vi.fn(),
    on: vi.fn((event: string, handler: (lng: string) => void) => {
      if (event === 'languageChanged') {
        languageChangedHandler = handler;
      }
    }),
  },
}));

vi.mock('i18next-browser-languagedetector', () => ({
  default: class MockLanguageDetector {
    addDetector(detector: { name: string; lookup: () => string | null }) {
      detectors[detector.name] = detector;
    }
  },
}));

describe('localization', () => {
  beforeEach(() => {
    vi.resetModules();
    Object.keys(detectors).forEach((key) => delete detectors[key]);
    languageChangedHandler = undefined;
    vi.mocked(getAppLanguage).mockReturnValue('en');
    vi.mocked(getLanguageCookieDomain).mockReturnValue('example.com');
    vi.mocked(getPreviewLocale).mockReturnValue(null);
    vi.mocked(isPreviewEnabled).mockReturnValue(false);
    vi.mocked(Cookies.set).mockClear();
  });

  it('detects the app language when not in preview mode', async () => {
    vi.mocked(getAppLanguage).mockReturnValue('uk');

    await import('../index');

    expect(detectors.languageDetector.lookup()).toBe('uk');
  });

  it('detects the preview locale over the app language when preview mode is enabled', async () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    vi.mocked(getPreviewLocale).mockReturnValue('az');
    vi.mocked(getAppLanguage).mockReturnValue('en');

    await import('../index');

    expect(detectors.languageDetector.lookup()).toBe('az');
  });

  it('falls back to the app language when preview mode is enabled but no preview locale is set', async () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    vi.mocked(getPreviewLocale).mockReturnValue(null);
    vi.mocked(getAppLanguage).mockReturnValue('en');

    await import('../index');

    expect(detectors.languageDetector.lookup()).toBe('en');
  });

  it('ignores the preview locale when preview mode is disabled', async () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(false);
    vi.mocked(getPreviewLocale).mockReturnValue('az');
    vi.mocked(getAppLanguage).mockReturnValue('en');

    await import('../index');

    expect(detectors.languageDetector.lookup()).toBe('en');
  });

  it('persists the language cookie on change when not in preview mode', async () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(false);

    await import('../index');
    languageChangedHandler?.('uk');

    expect(Cookies.set).toHaveBeenCalledWith('Language', 'uk', { expires: 365, domain: 'example.com' });
  });

  it('does not persist the language cookie on change while in preview mode', async () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);

    await import('../index');
    languageChangedHandler?.('uk');

    expect(Cookies.set).not.toHaveBeenCalled();
  });
});
