import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { MemoryRouter } from 'react-router';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { selectHeaderLogo, selectHeaderNavigation } from 'store/cmsContent';
import { selectCurrentUserAuthenticated, selectCurrentUserInfo } from 'store/currentUser';
import PublicHeader from '../PublicHeader';

vi.mock('../PublicHeader.styles', () => ({ default: () => ({}) }));
vi.mock('../components/HeaderNavLink/HeaderNavLink.styles', () => ({ default: () => ({}) }));

vi.mock('react-redux', () => ({
  useSelector: (selector: () => unknown) => selector(),
}));

vi.mock('store/cmsContent', () => ({
  selectHeaderNavigation: vi.fn(() => []),
  selectHeaderLogo: vi.fn(() => null),
  selectHeaderSignInLabel: vi.fn(() => null),
  selectSignInModal: vi.fn(() => null),
}));

vi.mock('store/currentUser', () => ({
  selectCurrentUserAuthenticated: vi.fn(() => false),
  selectCurrentUserInfo: vi.fn(() => null),
  selectCurrentUserAvatar: vi.fn(() => null),
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ logout: vi.fn() }),
}));

vi.mock('components/SearchInput', () => ({
  default: ({ onCancel, placeholder }: { onCancel: () => void; placeholder: string }) => (
    <div data-xpath="search-input">
      <span>{placeholder}</span>
      <button type="button" data-xpath="search-cancel" onClick={onCancel}>cancel</button>
    </div>
  ),
}));

vi.mock('#web-components/components/LanguageSwitcher', () => ({
  default: ({ language, onChange }: { language: string; onChange: (lang: string) => void }) => (
    <button type="button" data-xpath="language-switcher" onClick={() => onChange('az')}>{language}</button>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
  Trans: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const selectHeaderNavigationMock = vi.mocked(selectHeaderNavigation);
const selectHeaderLogoMock = vi.mocked(selectHeaderLogo);
const selectAuthenticatedMock = vi.mocked(selectCurrentUserAuthenticated);
const selectUserInfoMock = vi.mocked(selectCurrentUserInfo);

const navItems = [
  {
    id: 1, label: 'Services', link: '/services', isExternal: false,
  },
  {
    id: 2, label: 'External', link: 'https://example.com', isExternal: true,
  },
  {
    id: 3, label: 'Root', link: '/', isExternal: false,
  },
];

const baseProps = {
  onLoginClick: vi.fn(),
  languageList: ['en', 'az'],
  language: 'en',
  onChangeLanguage: vi.fn(),
};

const renderHeader = (props = {}, initialPath = '/services') => render(
  <MemoryRouter initialEntries={[initialPath]}>
    <PublicHeader {...baseProps} {...props} />
  </MemoryRouter>,
);

describe('PublicHeader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectHeaderNavigationMock.mockReturnValue([]);
    selectHeaderLogoMock.mockReturnValue(null);
    selectAuthenticatedMock.mockReturnValue(false);
    selectUserInfoMock.mockReturnValue(null);
  });

  it('renders login button with translation key when not authenticated', () => {
    renderHeader();
    expect(screen.getAllByText('login.authorizeButtonLabel').length).toBeGreaterThan(0);
  });

  it('renders formatted user name when authenticated with user info', () => {
    selectAuthenticatedMock.mockReturnValue(true);
    selectUserInfoMock.mockReturnValue({ given_name: 'john', family_name: 'Doe' });
    renderHeader();
    expect(screen.getAllByText('J. Doe').length).toBeGreaterThan(0);
  });

  it('falls back to translation key when authenticated without user info', () => {
    selectAuthenticatedMock.mockReturnValue(true);
    selectUserInfoMock.mockReturnValue(null);
    renderHeader();
    expect(screen.getAllByText('login.authorizeButtonLabel').length).toBeGreaterThan(0);
  });

  it('calls onLoginClick when login button is clicked', () => {
    const onLoginClick = vi.fn();
    renderHeader({ onLoginClick });
    fireEvent.click(screen.getAllByText('login.authorizeButtonLabel')[0]);
    expect(onLoginClick).toHaveBeenCalled();
  });

  it('renders internal and external nav links', () => {
    selectHeaderNavigationMock.mockReturnValue(navItems);
    renderHeader();
    const internal = screen.getAllByText('Services')[0].closest('a');
    expect(internal).toHaveAttribute('href', '/services');
    const external = screen.getAllByText('External')[0].closest('a');
    expect(external).toHaveAttribute('href', 'https://example.com');
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('does not render nav or burger button when there are no nav items', () => {
    renderHeader();
    expect(screen.queryByTestId('burger-menu-button')).not.toBeInTheDocument();
    expect(document.querySelector('nav')).not.toBeInTheDocument();
  });

  it('opens and closes the burger menu drawer', () => {
    selectHeaderNavigationMock.mockReturnValue(navItems);
    renderHeader();
    fireEvent.click(screen.getByTestId('burger-menu-button'));
    // Drawer renders a second copy of nav links
    expect(screen.getAllByText('Services').length).toBe(2);
  });

  it('renders logo image with alt fallback to app title', () => {
    selectHeaderLogoMock.mockReturnValue({ url: '/uploads/logo.png', alt: null });
    renderHeader();
    const img = screen.getByAltText('appTitle');
    expect(img).toBeInTheDocument();
  });

  it('renders logo image with provided alt text and external url as-is', () => {
    selectHeaderLogoMock.mockReturnValue({ url: 'https://cdn.example.com/logo.png', alt: 'My logo' });
    renderHeader();
    const img = screen.getByAltText('My logo');
    expect(img).toHaveAttribute('src', 'https://cdn.example.com/logo.png');
  });

  it('renders language switcher and propagates language change', () => {
    const onChangeLanguage = vi.fn();
    renderHeader({ onChangeLanguage });
    fireEvent.click(screen.getByTestId('language-switcher'));
    expect(onChangeLanguage).toHaveBeenCalledWith('az');
  });

  it('does not render language switcher for empty language list', () => {
    renderHeader({ languageList: [] });
    expect(screen.queryByTestId('language-switcher')).not.toBeInTheDocument();
  });

  it('marks the sign-in button as blocked in preview mode', () => {
    renderHeader();
    const loginButton = screen.getAllByText('login.authorizeButtonLabel')[0].closest('button');
    expect(loginButton).toHaveAttribute('data-disable-in-preview');
  });

  it('marks the language switcher as blocked in preview mode', () => {
    renderHeader();
    const languageSwitcher = screen.getByTestId('language-switcher');
    expect(languageSwitcher.closest('[data-disable-in-preview]')).not.toBeNull();
  });

  it('marks the profile menu trigger as blocked in preview mode', () => {
    selectAuthenticatedMock.mockReturnValue(true);
    selectUserInfoMock.mockReturnValue({ given_name: 'john', family_name: 'Doe' });
    renderHeader();
    const trigger = screen.getAllByText('J. Doe')[0].closest('[data-disable-in-preview]');
    expect(trigger).not.toBeNull();
  });

  it('marks the mobile drawer to-cabinet and sign-out buttons as blocked in preview mode', () => {
    selectAuthenticatedMock.mockReturnValue(true);
    selectUserInfoMock.mockReturnValue({ given_name: 'john', family_name: 'Doe' });
    selectHeaderNavigationMock.mockReturnValue(navItems);
    renderHeader();
    fireEvent.click(screen.getByTestId('burger-menu-button'));
    const toCabinetButton = screen.getByText('components:header.toCabinet').closest('button');
    const signOutButton = screen.getByText('components:header.signOut').closest('button');
    expect(toCabinetButton).toHaveAttribute('data-disable-in-preview');
    expect(signOutButton).toHaveAttribute('data-disable-in-preview');
  });

  it('shows search button on non-home pages and opens the search bar', () => {
    renderHeader({}, '/services');
    const searchButton = screen.getByTestId('search-button');
    fireEvent.click(searchButton);
    expect(screen.queryByTestId('search-button')).not.toBeInTheDocument();
  });

  it('shows search button on the home page', () => {
    renderHeader({}, '/');
    expect(screen.getByTestId('search-button')).toBeInTheDocument();
  });

  it('closes search via the search input cancel callback', () => {
    renderHeader({}, '/services');
    fireEvent.click(screen.getByTestId('search-button'));
    fireEvent.click(screen.getByTestId('search-cancel'));
    expect(screen.getByTestId('search-button')).toBeInTheDocument();
  });
});
