import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useSelector } from 'react-redux';
import useAuthentication from 'hooks/useAuthentication';
import { useLocation } from 'react-router';
import { render, screen } from '#shared/utils/testUtils';
import NavLinks from '../NavLinks';

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useLocation: vi.fn(),
  };
});

vi.mock('#web-components/components/Navbar/components/NavLink', () => ({
  default: ({ name, to, selected }: any) => (
    <div data-xpath="nav-link" data-selected={selected}>
      {name}
      {' '}
      -
      {to}
    </div>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('NavLinks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useLocation as any).mockReturnValue({ pathname: '/home' });
    (useSelector as any).mockReturnValue(null);
  });

  it('renders nothing when not authenticated', () => {
    (useAuthentication as any).mockReturnValue({ authenticated: false });
    const { container } = render(<NavLinks />);
    expect(container.firstChild).toBeNull();
  });

  it('renders links when authenticated, hiding delegations for non-legal-representative', () => {
    (useAuthentication as any).mockReturnValue({ authenticated: true });
    render(<NavLinks />);

    expect(screen.getAllByTestId('nav-link')).toHaveLength(3);
    expect(screen.getByText(/appSections.cardList.title/)).toBeInTheDocument();
    expect(screen.queryByText(/appSections.delegations.title/)).not.toBeInTheDocument();
  });

  it('shows delegations link for legal representative', () => {
    (useAuthentication as any).mockReturnValue({ authenticated: true });
    (useSelector as any).mockReturnValue({
      certificate: { structureData: { legalRepresentative: true } },
    });
    render(<NavLinks />);

    expect(screen.getAllByTestId('nav-link')).toHaveLength(4);
    expect(screen.getByText(/appSections.delegations.title/)).toBeInTheDocument();
  });

  it('highlights selected link', () => {
    (useAuthentication as any).mockReturnValue({ authenticated: true });
    (useLocation as any).mockReturnValue({ pathname: '/card-list' });
    render(<NavLinks />);

    const links = screen.getAllByTestId('nav-link');
    const selectedCardListLink = links.find((l) => l.textContent?.includes('/card-list'));
    expect(selectedCardListLink?.getAttribute('data-selected')).toBe('true');
  });
});
