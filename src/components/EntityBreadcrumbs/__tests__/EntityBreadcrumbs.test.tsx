import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import EntityBreadcrumbs from '../EntityBreadcrumbs';

const mockNavigate = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('EntityBreadcrumbs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all breadcrumb labels', () => {
    render(
      <EntityBreadcrumbs
        items={[
          { label: 'Home', path: '/' },
          { label: 'Guides', path: '/guides' },
          { label: 'Current Guide' },
        ]}
      />,
    );
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Guides')).toBeInTheDocument();
    expect(screen.getByText('Current Guide')).toBeInTheDocument();
  });

  it('renders clickable buttons for non-last items with path', () => {
    render(
      <EntityBreadcrumbs
        items={[
          { label: 'Home', path: '/' },
          { label: 'Current' },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Current' })).not.toBeInTheDocument();
  });

  it('navigates when clickable breadcrumb is clicked', () => {
    render(
      <EntityBreadcrumbs
        items={[
          { label: 'Home', path: '/' },
          { label: 'Current' },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});
