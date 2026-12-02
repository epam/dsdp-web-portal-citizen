import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import BigTagsSection from '../BigTagsSection';

const items = [
  { id: 1, value: 'Agriculture' },
  { id: 2, value: 'Finance' },
];

describe('BigTagsSection', () => {
  it('renders items', () => {
    render(<BigTagsSection title="Data Providers" items={items} />);
    expect(screen.getByText('Agriculture')).toBeInTheDocument();
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(<BigTagsSection title="Data Providers" items={items} />);
    expect(screen.getByText('Data Providers')).toBeInTheDocument();
  });

  it('does not render title when null', () => {
    render(<BigTagsSection title={null} items={items} />);
    expect(screen.queryByText('Data Providers')).toBeNull();
  });

  it('returns null when items array is empty', () => {
    const { container } = render(<BigTagsSection title="Data Providers" items={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
