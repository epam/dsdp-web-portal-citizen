import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useSelector, useDispatch } from 'react-redux';
import useAuthentication from 'hooks/useAuthentication';
import { getHeaderRequest } from 'store/cmsContent';
import { ERROR_TYPE } from '#shared/types/common';
import { render, screen } from '#shared/utils/testUtils';
import StandardLayout from '../StandardLayout';

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    ScrollRestoration: () => <div data-xpath="scroll-restoration" />,
  };
});

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
    useDispatch: vi.fn(),
  };
});

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

vi.mock('components/Footer/Footer', () => ({
  default: () => <div data-xpath="footer" />,
}));

vi.mock('#web-components/components/Layouts/Standard', () => ({
  default: ({
    children, title, loader, sidebar,
  }: any) => (
    <div data-xpath="standard-layout-common">
      <h1>{title}</h1>
      {loader}
      <div data-xpath="sidebar">{sidebar.menu}</div>
      {children}
    </div>
  ),
}));

vi.mock('components/Menu', () => ({
  default: () => <div data-xpath="menu" />,
}));

vi.mock('components/Loader', () => ({
  default: ({ show }: any) => (show ? <div data-xpath="component-loader" /> : null),
}));

vi.mock('../../Error', () => ({
  default: ({ error }: any) => <div data-xpath="error-layout">{error?.message || 'Error'}</div>,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: {
      language: 'en',
      changeLanguage: vi.fn(),
      options: { nsSeparator: ':' },
      t: (s: string) => s,
    },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

global.ENVIRONMENT_VARIABLES = {
  supportedLanguages: ['en'],
} as any;

describe('StandardLayout', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useSelector as any).mockReturnValue(null); // criticalError
    (useAuthentication as any).mockReturnValue({ authenticated: true });
  });

  it('renders correctly with title and children', () => {
    render(<StandardLayout title="Test Title">Test Children</StandardLayout>);

    expect(screen.getByTestId('standard-layout-common')).toHaveTextContent('Test Title');
    expect(screen.getByText('Test Children')).toBeInTheDocument();
    expect(screen.getByTestId('menu')).toBeInTheDocument();
    expect(screen.getByTestId('scroll-restoration')).toBeInTheDocument();
  });

  it('loads CMS header in notification mode for authenticated users', () => {
    render(<StandardLayout title="Test Title" />);

    expect(dispatchMock).toHaveBeenCalledWith(getHeaderRequest(ERROR_TYPE.NOTIFICATION));
  });

  it('shows loader when isLoading is true', () => {
    render(<StandardLayout title="Title" isLoading />);
    expect(screen.getByTestId('component-loader')).toBeInTheDocument();
  });

  it('renders ErrorLayout when error is present', () => {
    render(<StandardLayout title="Title" error={{ message: 'Critical Error' } as any} />);
    expect(screen.getByTestId('error-layout')).toHaveTextContent('Critical Error');
  });

  it('renders ErrorLayout when criticalError is in state', () => {
    (useSelector as any).mockReturnValue({ message: 'Store Error' });
    render(<StandardLayout title="Title" />);
    expect(screen.getByTestId('error-layout')).toHaveTextContent('Store Error');
  });
});
