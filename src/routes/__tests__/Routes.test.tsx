import React from 'react';

import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';

import { render, screen } from '#shared/utils/testUtils';
import useAuthentication from 'hooks/useAuthentication';
import { useSelector, useDispatch } from 'react-redux';
import { Outlet, useMatch } from 'react-router';
import { onboardingProcessRequestSuccess } from 'store/onboarding';

// eslint-disable-next-line import/first
import useRouteData from 'hooks/useRouteData';
import Routes from '../Routes';

vi.mock('components/Layouts/Public', () => ({ default: () => <Outlet /> }));
vi.mock('pages/Home', () => ({ default: () => <div data-xpath="home-page" /> }));
vi.mock('pages/ProcessList', () => ({ default: () => <div /> }));
vi.mock('pages/NotFound', () => ({ default: () => <div /> }));
vi.mock('pages/Error', () => ({ default: () => <div data-xpath="error-page" /> }));
vi.mock('pages/PublicError', () => ({ default: () => <div data-xpath="error-page" /> }));
vi.mock('pages/Task', () => ({ default: () => <div /> }));
vi.mock('pages/ProcessInstanceList', () => ({ default: () => <div /> }));
vi.mock('pages/Forbidden', () => ({ default: () => <div /> }));
vi.mock('pages/StartForm', () => ({ default: () => <div /> }));
vi.mock('pages/Profile', () => ({ default: () => <div /> }));
vi.mock('pages/ProfileEdit', () => ({ default: () => <div /> }));
vi.mock('pages/NotificationList', () => ({ default: () => <div /> }));
vi.mock('pages/ProfileConfirmChannel', () => ({ default: () => <div /> }));
vi.mock('pages/CardList', () => ({ default: () => <div /> }));
vi.mock('pages/Card', () => ({ default: () => <div /> }));
vi.mock('pages/Form', () => ({ default: () => <div /> }));
vi.mock('pages/ServiceDescription', () => ({ default: () => <div /> }));
vi.mock('pages/ArticleDescription', () => ({ default: () => <div /> }));
vi.mock('pages/NewsList', () => ({ default: () => <div /> }));

vi.mock('components/Loader', () => ({
  default: ({ show }: { show: boolean }) => (show ? <div data-xpath="loader" /> : null),
}));
vi.mock('components/Notifications', () => ({
  default: () => <div data-xpath="notifications" />,
}));
vi.mock('#shared/utils/NavigationListener', () => ({ default: () => null }));

vi.mock('hooks/useAuthentication', () => ({ default: vi.fn() }));
vi.mock('hooks/useRouteData', () => ({ default: vi.fn(() => ({})) }));
vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));
vi.mock('store/onboarding', () => ({
  onboardingProcessRequest: Object.assign(
    vi.fn(() => ({ type: 'onboarding/onboardingProcessRequest' })),
    { type: 'onboarding/onboardingProcessRequest' },
  ),
  selectOnboardingProcessStatusChecked: vi.fn(),
  onboardingProcessRequestSuccess: Object.assign(
    vi.fn(() => ({ type: 'onboarding/onboardingProcessRequestSuccess' })),
    { type: 'onboarding/onboardingProcessRequestSuccess' },
  ),
}));

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useMatch: vi.fn() };
});
// eslint-disable-next-line import/first

describe('RootLayout', () => {
  const mockDispatch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(mockDispatch);
    (useSelector as any).mockReturnValue(false);
    (useMatch as any).mockReturnValue(null);
    (useRouteData as any).mockReturnValue({});
  });

  it('shows loader when authentication is not initialized', () => {
    (useAuthentication as any).mockReturnValue({
      initialized: false,
      error: null,
      hasUnregisteredRealmRole: false,
    });
    render(<Routes />);
    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });

  it('renders main content when initialized without error', () => {
    (useAuthentication as any).mockReturnValue({
      initialized: true,
      error: null,
      hasUnregisteredRealmRole: false,
    });
    render(<Routes />);
    expect(screen.getByTestId('notifications')).toBeInTheDocument();
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
  });

  it('renders error page when authentication error occurs on private route', () => {
    (useRouteData as any).mockReturnValue({ private: true });
    (useAuthentication as any).mockReturnValue({
      initialized: true,
      error: { message: 'Auth error' },
      hasUnregisteredRealmRole: false,
    });
    render(<Routes />);
    expect(screen.getByTestId('error-page')).toBeInTheDocument();
  });

  it('dispatches onboardingProcessRequestSuccess when on start form path', () => {
    (useMatch as any).mockReturnValue({ params: { processDefinitionKey: 'test' } });
    (useAuthentication as any).mockReturnValue({
      initialized: true,
      error: null,
      hasUnregisteredRealmRole: false,
    });
    render(<Routes />);
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: (onboardingProcessRequestSuccess as any).type }),
    );
  });
});
