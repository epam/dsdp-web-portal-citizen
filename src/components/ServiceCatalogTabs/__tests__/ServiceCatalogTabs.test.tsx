import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { useMediaQuery } from '@material-ui/core';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ServiceCatalogTabs from '../ServiceCatalogTabs';

vi.mock('@material-ui/core', async () => {
  const actual = await vi.importActual<typeof import('@material-ui/core')>('@material-ui/core');
  return { ...actual, useMediaQuery: vi.fn(() => false) };
});

const mockTabs = [
  { id: 1, label: 'Business events', type: 'business-event' as const },
  { id: 2, label: 'Categories', type: 'category' as const },
  { id: 3, label: 'Providers', type: 'provider' as const },
];

describe('ServiceCatalogTabs', () => {
  it('renders all tab labels', () => {
    render(<ServiceCatalogTabs tabs={mockTabs} activeTab="business-event" onTabChange={vi.fn()} />);

    expect(screen.getByRole('tab', { name: 'Business events' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Categories' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Providers' })).toBeInTheDocument();
  });

  it('marks the active tab as selected', () => {
    render(<ServiceCatalogTabs tabs={mockTabs} activeTab="category" onTabChange={vi.fn()} />);

    expect(screen.getByRole('tab', { name: 'Categories' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Business events' })).toHaveAttribute('aria-selected', 'false');
  });

  it('calls onTabChange with the type of the clicked tab', () => {
    const onTabChange = vi.fn();
    render(<ServiceCatalogTabs tabs={mockTabs} activeTab="business-event" onTabChange={onTabChange} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Providers' }));

    expect(onTabChange).toHaveBeenCalledWith('provider');
  });

  it('renders nothing without tabs', () => {
    render(<ServiceCatalogTabs tabs={[]} activeTab="business-event" onTabChange={vi.fn()} />);

    expect(screen.queryAllByRole('tab')).toHaveLength(0);
  });

  describe('on mobile', () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(true);
    });

    afterEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(false);
    });

    it('shows the active tab as a dropdown button instead of a tab row', () => {
      render(<ServiceCatalogTabs tabs={mockTabs} activeTab="category" onTabChange={vi.fn()} />);

      expect(screen.queryAllByRole('tab')).toHaveLength(0);
      expect(screen.getByRole('button', { name: 'Categories' })).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens the list and calls onTabChange with the chosen type', async () => {
      const onTabChange = vi.fn();
      render(<ServiceCatalogTabs tabs={mockTabs} activeTab="business-event" onTabChange={onTabChange} />);

      fireEvent.click(screen.getByRole('button', { name: 'Business events' }));
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Providers' }));

      expect(onTabChange).toHaveBeenCalledWith('provider');
    });
  });
});
