import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';

import SearchEmptyState from '../SearchEmptyState';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

vi.mock('assets/empty-state-bg.svg', () => ({ default: 'empty-state-bg.svg' }));
vi.mock('assets/magnifying-glass-fail.svg', () => ({ default: 'magnifying-glass-fail.svg' }));

describe('SearchEmptyState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('initial variant', () => {
    it('renders the initial title and description', () => {
      render(<SearchEmptyState initial />);
      expect(screen.getByText('searchPage.emptyState.initialTitle')).toBeInTheDocument();
      expect(screen.getByText('searchPage.emptyState.initialDescription')).toBeInTheDocument();
    });

    it('does not render a reset filters button', () => {
      render(<SearchEmptyState initial />);
      expect(
        screen.queryByRole('button', { name: 'searchPage.emptyState.resetFilters' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('empty results without active filters', () => {
    it('renders the default title and description', () => {
      render(<SearchEmptyState hasActiveFilters={false} />);
      expect(screen.getByText('searchPage.emptyState.title')).toBeInTheDocument();
      expect(screen.getByText('searchPage.emptyState.description')).toBeInTheDocument();
    });

    it('does not render a reset filters button', () => {
      render(<SearchEmptyState hasActiveFilters={false} onResetFilters={vi.fn()} />);
      expect(
        screen.queryByRole('button', { name: 'searchPage.emptyState.resetFilters' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('empty results with active filters', () => {
    it('renders the filters title and hides the description', () => {
      render(<SearchEmptyState hasActiveFilters onResetFilters={vi.fn()} />);
      expect(screen.getByText('searchPage.emptyState.filtersTitle')).toBeInTheDocument();
      expect(screen.queryByText('searchPage.emptyState.description')).not.toBeInTheDocument();
    });

    it('renders a reset filters button and calls onResetFilters when clicked', () => {
      const onResetFilters = vi.fn();
      render(<SearchEmptyState hasActiveFilters onResetFilters={onResetFilters} />);
      fireEvent.click(screen.getByRole('button', { name: 'searchPage.emptyState.resetFilters' }));
      expect(onResetFilters).toHaveBeenCalledTimes(1);
    });

    it('does not render a reset filters button when onResetFilters is not provided', () => {
      render(<SearchEmptyState hasActiveFilters />);
      expect(
        screen.queryByRole('button', { name: 'searchPage.emptyState.resetFilters' }),
      ).not.toBeInTheDocument();
    });
  });
});
