import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import useAuthentication from 'hooks/useAuthentication';
import { useNavigate } from 'react-router';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import Menu from '../Menu';

vi.mock('react-redux', () => ({
  useSelector: (selector: () => unknown) => selector(),
}));

vi.mock('store/currentUser', () => ({
  selectCurrentUserAvatar: vi.fn(() => null),
}));

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

vi.mock('#web-components/components/AccountMenu', () => ({
  default: ({
    name, onLogoutClick, onProfileClick, profileLabel, logoutLabel,
  }: any) => (
    <div data-xpath="account-menu">
      <span>{name}</span>
      <button onClick={onProfileClick}>{profileLabel}</button>
      <button onClick={onLogoutClick}>{logoutLabel}</button>
    </div>
  ),
}));

vi.mock('components/SignOutModal/SignOutModal', () => ({
  default: ({ isOpen, onOpenChange }: any) => (
    isOpen ? <div data-xpath="sign-out-modal"><button onClick={() => onOpenChange(false)}>close</button></div> : null
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

describe('Menu', () => {
  const mockLogout = vi.fn();
  const mockNavigate = vi.fn();
  const mockInfo = {
    given_name: 'John',
    family_name: 'Doe',
    name: 'John Doe',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useNavigate as any).mockReturnValue(mockNavigate);
  });

  it('renders nothing when not authenticated', () => {
    (useAuthentication as any).mockReturnValue({
      authenticated: false,
    });
    const { container } = render(<Menu />);
    expect(container.firstChild).toBeNull();
  });

  it('renders correctly when authenticated', () => {
    (useAuthentication as any).mockReturnValue({
      authenticated: true,
      info: mockInfo,
      logout: mockLogout,
    });
    render(<Menu />);

    expect(screen.getByTestId('account-menu')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('opens sign out modal when logout button is clicked', () => {
    (useAuthentication as any).mockReturnValue({
      authenticated: true,
      info: mockInfo,
      logout: mockLogout,
    });
    render(<Menu />);

    fireEvent.click(screen.getByText('header.logout'));
    expect(screen.getByTestId('sign-out-modal')).toBeInTheDocument();
  });

  it('navigates to profile when profile button is clicked', () => {
    (useAuthentication as any).mockReturnValue({
      authenticated: true,
      info: mockInfo,
      logout: mockLogout,
    });
    render(<Menu />);

    fireEvent.click(screen.getByText('header.profile'));
    expect(mockNavigate).toHaveBeenCalled();
  });
});
