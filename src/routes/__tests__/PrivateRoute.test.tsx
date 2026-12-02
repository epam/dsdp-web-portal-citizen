import React from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { screen } from '#shared/utils/testUtils';
import { MemoryRouter, Route, Routes } from 'react-router';
import { render } from '#shared/utils/testUtils';
import { ROUTES } from 'constants/routes';

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

import useAuthentication from 'hooks/useAuthentication';
import PrivateRoute from '../PrivateRoute';

const useAuthMock = vi.mocked(useAuthentication);

const renderWithRouter = (
  authenticated: boolean,
  hasRole: boolean,
  isForbidden?: boolean,
) => {
  useAuthMock.mockReturnValue({
    authenticated,
    hasRealmRole: vi.fn().mockReturnValue(hasRole),
  } as any);

  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route element={<PrivateRoute roles={['citizen']} isForbidden={isForbidden} />}>
          <Route path="/protected" element={<div data-xpath="protected-content">Protected</div>} />
        </Route>
        <Route path={ROUTES.HOME} element={<div data-xpath="home">Home</div>} />
        <Route path={ROUTES.FORBIDDEN} element={<div data-xpath="forbidden">Forbidden</div>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('PrivateRoute', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders children when authenticated and authorized', () => {
    renderWithRouter(true, true);
    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('redirects to home when not authenticated', () => {
    renderWithRouter(false, false);
    expect(screen.getByTestId('home')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('redirects to forbidden when authenticated but missing role', () => {
    renderWithRouter(true, false);
    expect(screen.getByTestId('forbidden')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  describe('isForbidden', () => {
    it('renders children when isForbidden is false', () => {
      renderWithRouter(true, true, false);
      expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    });

    it('redirects to forbidden when isForbidden is true', () => {
      renderWithRouter(true, true, true);
      expect(screen.getByTestId('forbidden')).toBeInTheDocument();
      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    });

    it('renders children when isForbidden is not set', () => {
      renderWithRouter(true, true);
      expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    });
  });
});