import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import ErrorBoundary from '../ErrorBoundary';

vi.mock('#web-components/components/Layouts/Error', () => ({
  default: ({ error }: any) => <div data-xpath="error-layout">{error?.title}</div>,
}));

vi.mock('pages/PublicError', () => ({
  default: () => <div data-xpath="public-error" />,
}));

vi.mock('components/LogoImage', () => ({
  default: () => <div data-xpath="logo-icon" />,
}));

vi.mock('#shared/utils/registrySettings', () => ({
  getRegistryTitle: vi.fn(() => 'Registry Title'),
  getRegistryTitleFull: vi.fn(() => 'Registry Full Title'),
}));

const ThrowError = () => {
  throw new Error('Test Error');
};

describe('ErrorBoundary', () => {
  const t = (s: string) => s;
  const i18n = { language: 'en' } as any;

  beforeEach(() => {
    vi.clearAllMocks();
    // Silence console.error for expected error
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders children when no error', () => {
    render(
      <ErrorBoundary t={t as any} i18n={i18n} tReady>
        <div data-xpath="child">Child</div>
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('renders PublicError when error occurs', () => {
    render(
      <ErrorBoundary t={t as any} i18n={i18n} tReady>
        <ThrowError />
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('public-error')).toBeInTheDocument();
  });
});
