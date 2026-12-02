import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import StarIconItemsSection from '../StarIconItemsSection';

const section = {
  id: 1,
  title: 'Available Information',
  description: 'Some description',
  items: [
    { id: 1, title: 'Item One', description: 'Desc one' },
    { id: 2, title: 'Item Two', description: '' },
  ],
};

describe('StarIconItemsSection', () => {
  it('renders section title and items', () => {
    render(<StarIconItemsSection section={section} />);
    expect(screen.getByText('Available Information')).toBeInTheDocument();
    expect(screen.getByText('Item One')).toBeInTheDocument();
    expect(screen.getByText('Item Two')).toBeInTheDocument();
  });

  it('renders section description when provided', () => {
    render(<StarIconItemsSection section={section} />);
    expect(screen.getByText('Some description')).toBeInTheDocument();
  });

  it('does not render description when null', () => {
    render(<StarIconItemsSection section={{ ...section, description: null }} />);
    expect(screen.queryByText('Some description')).toBeNull();
  });

  it('returns null when items array is empty', () => {
    const { container } = render(<StarIconItemsSection section={{ ...section, items: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders item descriptions', () => {
    render(<StarIconItemsSection section={section} />);
    expect(screen.getByText('Desc one')).toBeInTheDocument();
  });
});
