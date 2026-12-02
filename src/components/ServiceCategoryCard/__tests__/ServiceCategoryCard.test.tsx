import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ServiceCategoryCard from '../ServiceCategoryCard';

const mockCategory = {
  id: 1,
  documentId: 'cat1',
  name: 'Finance',
  image: null,
  services: [{ id: 1 }, { id: 2 }, { id: 3 }],
};

describe('ServiceCategoryCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders category name', () => {
    render(<ServiceCategoryCard category={mockCategory as any} />);
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('renders service count when no caption provided', () => {
    render(<ServiceCategoryCard category={mockCategory as any} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders available services caption with count when provided', () => {
    render(
      <ServiceCategoryCard
        category={mockCategory as any}
        availableServicesCaption="Available services"
      />,
    );
    expect(screen.getByText('Available services: 3')).toBeInTheDocument();
  });

  it('shows 0 count when services is null', () => {
    const catNoServices = { ...mockCategory, services: null };
    render(<ServiceCategoryCard category={catNoServices as any} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('calls onClick when card is clicked', () => {
    const onClick = vi.fn();
    render(<ServiceCategoryCard category={mockCategory as any} onClick={onClick} />);
    fireEvent.click(screen.getByText('Finance'));
    expect(onClick).toHaveBeenCalled();
  });

  it('renders category image when provided', () => {
    const catWithImage = { ...mockCategory, image: { url: '/cat.png', alt: 'Finance category' } };
    render(<ServiceCategoryCard category={catWithImage as any} />);
    expect(screen.getByAltText('Finance category')).toBeInTheDocument();
  });

  it('renders defaultCategoryImage when category has no image', () => {
    render(
      <ServiceCategoryCard
        category={mockCategory as any}
        defaultCategoryImage={{ url: '/default.png', alt: 'Default category' }}
      />,
    );
    expect(screen.getByAltText('Default category')).toBeInTheDocument();
  });

  it('prefers category image over defaultCategoryImage', () => {
    const catWithImage = { ...mockCategory, image: { url: '/cat.png', alt: 'Category img' } };
    render(
      <ServiceCategoryCard
        category={catWithImage as any}
        defaultCategoryImage={{ url: '/default.png', alt: 'Default img' }}
      />,
    );
    expect(screen.getByAltText('Category img')).toBeInTheDocument();
    expect(screen.queryByAltText('Default img')).toBeNull();
  });

  it('opens on Enter and is exposed as a link', () => {
    const onClick = vi.fn();
    render(<ServiceCategoryCard category={mockCategory as any} onClick={onClick} />);
    const card = screen.getByRole('link');
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is not a link without onClick', () => {
    render(<ServiceCategoryCard category={mockCategory as any} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
