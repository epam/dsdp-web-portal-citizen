import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { MemoryRouter, Route, Routes } from 'react-router';
import PublicLayout from '../PublicLayout';
import PublicPage from '../PublicPage';

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useLocation: vi.fn(() => ({ pathname: '/' })),
    ScrollRestoration: () => <div data-xpath="scroll-restoration" />,
  };
});

vi.mock('#web-components/components/Loader2', () => ({ default: () => null }));

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(() => vi.fn()),
  useSelector: vi.fn(() => null),
}));

vi.mock('components/Loader', () => ({ default: ({ show }: any) => (show ? <div data-xpath="loader" /> : null) }));
vi.mock('hooks/useAuthentication', () => ({ default: () => ({ authenticated: false, login: vi.fn() }) }));
vi.mock('components/Footer', () => ({ default: () => <div data-xpath="footer" /> }));
vi.mock('../PublicLayout.styles', () => ({ default: () => ({}) }));
vi.mock('components/GovernmentBanner/GovernmentBanner', () => ({ default: () => null }));
vi.mock('../../Error', () => ({ default: ({ error }: any) => <div data-xpath="error-layout">{error?.message}</div> }));

vi.mock('pages/PublicError', () => ({ default: () => <div data-xpath="public-error" /> }));

vi.mock('components/PublicHeader/PublicHeader', () => ({
  default: ({ onLoginClick, language, onChangeLanguage }: any) => (
    <div>
      <div data-xpath="logo-link" />
      <div
        data-xpath="language-switcher"
        onClick={() => onChangeLanguage('az')}
        onKeyDown={() => onChangeLanguage('az')}
        role="button"
        tabIndex={0}
      >
        {language}
      </div>
      <button type="button" onClick={onLoginClick}>login.authorizeButtonLabel</button>
    </div>
  ),
}));

vi.mock('#web-components/components/Container', () => ({ default: ({ children }: any) => <div>{children}</div> }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: {
      language: 'en',
      changeLanguage: vi.fn(),
    },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

global.ENVIRONMENT_VARIABLES = {
  supportedLanguages: ['en', 'az'],
} as any;

const TestPage = (props: React.ComponentProps<typeof PublicPage>) => <PublicPage {...props}>Content</PublicPage>;

const renderLayout = (pageProps: React.ComponentProps<typeof PublicPage> = {}) => render(
  <MemoryRouter>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<TestPage {...pageProps} />} />
      </Route>
    </Routes>
  </MemoryRouter>,
);

describe('PublicLayout', () => {
  const onLoginClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the page inside the layout', () => {
    renderLayout();

    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByTestId('logo-link')).toBeInTheDocument();
    expect(screen.getByTestId('language-switcher')).toBeInTheDocument();
    expect(screen.getByText('login.authorizeButtonLabel')).toBeInTheDocument();
    expect(screen.getByTestId('scroll-restoration')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  it('renders PublicError when the page reports an error', () => {
    renderLayout({ error: { message: 'Error Message' } as any });

    expect(screen.getByTestId('public-error')).toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('calls the onLoginClick reported by the page', () => {
    renderLayout({ onLoginClick });

    fireEvent.click(screen.getByText('login.authorizeButtonLabel'));

    expect(onLoginClick).toHaveBeenCalled();
  });
});
