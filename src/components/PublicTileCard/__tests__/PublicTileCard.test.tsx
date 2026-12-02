import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import PublicTileCard from '../PublicTileCard';

const mockNavigate = vi.fn();

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('components/TagsContainer', () => ({
  default: ({ categories }: any) => (
    <div data-xpath="tags-container">
      {categories.map((cat: any) => cat.name).join(', ')}
    </div>
  ),
}));

const mockItem = {
  id: 1,
  documentId: 'svc1',
  title: 'Digital Service',
  description: 'Service description',
  icon: null,
};

describe('PublicTileCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders item title and description', () => {
    render(<PublicTileCard item={mockItem} />);
    expect(screen.getByText('Digital Service')).toBeInTheDocument();
    expect(screen.getByText('Service description')).toBeInTheDocument();
  });

  it('renders tags when tags prop is provided', () => {
    render(<PublicTileCard item={mockItem} tags={[{ id: 10, name: 'Finance' }]} />);
    expect(screen.getByTestId('tags-container')).toBeInTheDocument();
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('navigates to service description page on click when no onClick prop', () => {
    render(<PublicTileCard item={mockItem} />);
    fireEvent.click(screen.getByText('Digital Service'));
    expect(mockNavigate).toHaveBeenCalled();
  });

  it('calls onClick prop instead of navigating when provided', () => {
    const onClick = vi.fn();
    render(<PublicTileCard item={mockItem} onClick={onClick} />);
    fireEvent.click(screen.getByText('Digital Service'));
    expect(onClick).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('renders defaultImage when item has no icon', () => {
    render(
      <PublicTileCard
        item={mockItem}
        defaultImage={{ url: '/default.png', alternativeText: 'Default icon' }}
      />,
    );
    expect(screen.getByAltText('Default icon')).toBeInTheDocument();
  });

  it('sets data-xpath attribute when provided', () => {
    render(<PublicTileCard item={mockItem} data-xpath="my-service-card" />);
    expect(screen.getByTestId('my-service-card')).toBeInTheDocument();
  });

  it('does not render tags container when no tags are provided', () => {
    render(<PublicTileCard item={mockItem} />);
    expect(screen.queryByTestId('tags-container')).toBeNull();
  });
});
