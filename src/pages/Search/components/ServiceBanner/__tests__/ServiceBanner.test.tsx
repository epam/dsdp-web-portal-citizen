import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';

import ServiceBanner from '../ServiceBanner';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

vi.mock('assets/service-banner-bg.png', () => ({ default: 'service-banner-bg.png' }));

vi.mock('constants/routes', () => ({
  APP_URL_PREFIX: '',
  ROUTES: {
    SERVICE_CATALOG: '/service-catalog',
  },
}));

describe('ServiceBanner', () => {
  const openSpy = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('open', openSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the title, description and action from translations', () => {
    render(<ServiceBanner />);
    expect(screen.getByText('searchPage.serviceBanner.title')).toBeInTheDocument();
    expect(screen.getByText('searchPage.serviceBanner.description')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'searchPage.serviceBanner.action' }),
    ).toBeInTheDocument();
  });

  it('renders as an aside landmark', () => {
    render(<ServiceBanner />);
    expect(screen.getByRole('complementary')).toBeInTheDocument();
  });

  it('opens the service catalog in a new tab when the action is clicked', () => {
    render(<ServiceBanner />);
    fireEvent.click(screen.getByRole('button', { name: 'searchPage.serviceBanner.action' }));
    expect(openSpy).toHaveBeenCalledWith('/service-catalog', '_blank', 'noopener,noreferrer');
  });
});
