import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { CatalogCardsSkeleton, CatalogTabsSkeleton } from '../CatalogSkeleton';

describe('CatalogCardsSkeleton', () => {
  it.each([
    ['business-event', 2],
    ['category', 4],
    ['provider', 2],
    ['service', 3],
  ] as const)('renders the default number of %s cards', (variant, count) => {
    render(<CatalogCardsSkeleton variant={variant} />);
    expect(screen.getByTestId('catalog-skeleton').children).toHaveLength(count);
  });

  it('renders the requested number of cards', () => {
    render(<CatalogCardsSkeleton variant="category" count={6} />);
    expect(screen.getByTestId('catalog-skeleton').children).toHaveLength(6);
  });

  it('announces the loading state', () => {
    render(<CatalogCardsSkeleton variant="category" />);
    const container = screen.getByRole('status');
    expect(container).toHaveAttribute('aria-busy', 'true');
    expect(container).toHaveAttribute('aria-label');
  });

  it('passes the list class name to the container', () => {
    render(<CatalogCardsSkeleton variant="category" className="list" />);
    expect(screen.getByTestId('catalog-skeleton')).toHaveClass('list');
  });
});

describe('CatalogTabsSkeleton', () => {
  it('renders three tab placeholders', () => {
    render(<CatalogTabsSkeleton />);
    expect(screen.getByTestId('catalog-tabs-skeleton').children).toHaveLength(3);
  });
});
