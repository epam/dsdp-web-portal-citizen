import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import EmptyState from '../EmptyState';

const navigateMock = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useNavigate: () => navigateMock };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

describe('EmptyState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({ idx: 1 }, '');
  });

  it.each(['services', 'guides', 'news'] as const)('renders %s copy', (contentType) => {
    render(<EmptyState contentType={contentType} />);

    expect(screen.getByText(`emptyState.${contentType}.title`)).toBeInTheDocument();
    expect(screen.getByText(`emptyState.${contentType}.message`)).toBeInTheDocument();
  });

  it('navigates back when the back button is clicked', () => {
    render(<EmptyState contentType="services" />);

    fireEvent.click(screen.getByRole('button', { name: 'emptyState.backButton' }));

    expect(navigateMock).toHaveBeenCalledWith(-1);
  });

  it('goes to the fallback page when the page was opened directly', () => {
    window.history.replaceState({ idx: 0 }, '');
    render(<EmptyState contentType="services" fallbackPath="/service-catalog" />);

    fireEvent.click(screen.getByRole('button', { name: 'emptyState.backButton' }));

    expect(navigateMock).toHaveBeenCalledWith('/service-catalog');
  });
});
