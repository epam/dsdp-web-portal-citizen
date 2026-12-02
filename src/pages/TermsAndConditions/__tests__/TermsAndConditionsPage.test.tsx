import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { useSelector } from 'react-redux';
import TermsAndConditionsPage from '../TermsAndConditionsPage';

const mockDispatch = vi.fn();

vi.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ login: vi.fn() }),
}));

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div data-xpath="public-layout">{children}</div>,
}));

vi.mock('components/EntityBreadcrumbs', () => ({
  default: () => <div data-xpath="entity-breadcrumbs" />,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: { children: string }) => <div data-xpath="markdown">{children}</div>,
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children, className }: any) => <span className={className}>{children}</span>,
}));

beforeEach(() => {
  vi.mocked(useSelector).mockReset();
  mockDispatch.mockClear();
});

describe('TermsAndConditionsPage', () => {
  it('renders the layout and breadcrumbs', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(null);

    render(<TermsAndConditionsPage />);

    expect(screen.getByTestId('public-layout')).toBeInTheDocument();
    expect(screen.getByTestId('entity-breadcrumbs')).toBeInTheDocument();
  });

  it('renders title when termsAndConditions data is loaded', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce({
        title: 'Terms and Conditions',
        content: 'Content here',
        updatedAt: '2024-06-15T10:30:00.000Z',
      });

    render(<TermsAndConditionsPage />);

    expect(screen.getByText('Terms and Conditions')).toBeInTheDocument();
  });

  it('renders updatedOn label when updatedAt is present', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce({
        title: 'Terms',
        content: 'Content',
        updatedAt: '2024-06-15T10:30:00.000Z',
      });

    render(<TermsAndConditionsPage />);

    expect(screen.getByText('breadcrumbs.updatedOn')).toBeInTheDocument();
  });

  it('does not render updatedOn label when updatedAt is absent', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce({
        title: 'Terms',
        content: 'Content',
      });

    render(<TermsAndConditionsPage />);

    expect(screen.queryByText('breadcrumbs.updatedOn')).not.toBeInTheDocument();
  });

  it('renders markdown content', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce({
        title: 'Terms',
        content: '## Terms Content',
        updatedAt: '2024-06-15T10:30:00.000Z',
      });

    render(<TermsAndConditionsPage />);

    expect(screen.getByTestId('markdown')).toHaveTextContent('## Terms Content');
  });

  it('does not render markdown when content is absent', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce({ title: 'Terms', updatedAt: '2024-06-15T10:30:00.000Z' });

    render(<TermsAndConditionsPage />);

    expect(screen.queryByTestId('markdown')).not.toBeInTheDocument();
  });

  it('dispatches getTermsAndConditionsRequest on mount', () => {
    vi.mocked(useSelector)
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(null);

    render(<TermsAndConditionsPage />);

    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getTermsAndConditionsRequest' }),
    );
  });
});
