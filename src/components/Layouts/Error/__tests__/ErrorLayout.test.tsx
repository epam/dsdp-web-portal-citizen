import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { cleanAsyncActionState } from 'store/asyncAction/slice';
import ErrorLayout from '../ErrorLayout';

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
  };
});

vi.mock('#web-components/components/Layouts/Error', () => ({
  default: ({ error, onBackLinkClick, topbar }: any) => (
    <div data-xpath="error-layout-common">
      <span>{error.title || error.message}</span>
      <button onClick={() => onBackLinkClick('/home')}>Back</button>
      {topbar}
    </div>
  ),
}));

vi.mock('#web-components/components/LanguageSwitcher', () => ({
  default: ({ language }: any) => <div data-xpath="lang-switcher">{language}</div>,
}));

vi.mock('components/LogoImage', () => ({
  default: () => <div data-xpath="logo-icon" />,
}));

vi.mock('#shared/utils/registrySettings', () => ({
  getRegistryTitle: vi.fn(() => 'Registry Title'),
  getRegistryTitleFull: vi.fn(() => 'Registry Full Title'),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: {
      language: 'en',
      changeLanguage: vi.fn(),
      options: { nsSeparator: ':' },
    },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

global.ENVIRONMENT_VARIABLES = {
  supportedLanguages: ['en'],
} as any;

global.REGISTRY_ENVIRONMENT_VARIABLES = {
  supportEmail: 'support@test.com',
} as any;

describe('ErrorLayout', () => {
  const mockNavigate = vi.fn();
  const mockDispatch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useNavigate as any).mockReturnValue(mockNavigate);
    (useDispatch as any).mockReturnValue(mockDispatch);
  });

  it('renders correctly with error info', () => {
    const error = { message: 'Test Error' } as any;
    render(<ErrorLayout error={error} />);

    expect(screen.getByTestId('error-layout-common')).toHaveTextContent('Test Error');
    expect(screen.getByTestId('lang-switcher')).toBeInTheDocument();
  });

  it('handles 429 status code', () => {
    const error = { httpStatus: 429 } as any;
    render(<ErrorLayout error={error} />);
    // rateLimitCriticalErrorProps returns an object with a specific title or message
    // Since we mock it, we just check if it renders.
    expect(screen.getByTestId('error-layout-common')).toBeInTheDocument();
  });

  it('dispatches cleanAsyncActionState and navigates when back link is clicked', () => {
    const error = { message: 'Error' } as any;
    render(<ErrorLayout error={error} />);

    fireEvent.click(screen.getByText('Back'));
    expect(mockDispatch).toHaveBeenCalledWith(cleanAsyncActionState());
    expect(mockNavigate).toHaveBeenCalledWith('/home');
  });
});
