import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import NotSureSection from '../NotSureSection';

describe('NotSureSection - Clickable Cards', () => {
  const mockItems = [
    {
      id: 1,
      title: 'Recommendation 1',
      description: 'Description 1',
      image: null,
      link: '/guide/1',
    },
    {
      id: 2,
      title: 'Recommendation 2',
      description: 'Description 2',
      image: null,
      link: 'https://example.com',
    },
    {
      id: 3,
      title: 'Recommendation 3',
      description: 'Description 3',
      image: null,
      link: null,
    },
  ];

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders recommendation cards', () => {
    render(<NotSureSection title="Not Sure" items={mockItems} />);
    expect(screen.getByText('Recommendation 1')).toBeInTheDocument();
    expect(screen.getByText('Recommendation 2')).toBeInTheDocument();
    expect(screen.getByText('Recommendation 3')).toBeInTheDocument();
  });

  it('renders section title', () => {
    render(<NotSureSection title="Not Sure" items={mockItems} />);
    expect(screen.getByText('Not Sure')).toBeInTheDocument();
  });

  it('renders card without link as non-clickable', () => {
    render(<NotSureSection title="Not Sure" items={mockItems} />);
    const card3 = screen.getByText('Recommendation 3').closest('div');
    expect(card3).not.toHaveAttribute('role', 'button');
    expect(card3).not.toHaveAttribute('tabIndex');
  });

  it('renders clickable cards with proper ARIA attributes', () => {
    render(<NotSureSection title="Not Sure" items={mockItems} />);

    const card1 = screen.getByText('Recommendation 1').closest('[role="button"]');
    expect(card1).toHaveAttribute('role', 'button');
    expect(card1).toHaveAttribute('tabIndex', '0');
  });

  it('opens link in new tab when card is clicked', () => {
    const openMock = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(<NotSureSection title="Not Sure" items={mockItems} />);

    const card1 = screen.getByText('Recommendation 1').closest('[role="button"]');
    fireEvent.click(card1!);

    expect(openMock).toHaveBeenCalledWith('/guide/1', '_blank', 'noreferrer');
    expect(openMock).toHaveBeenCalledTimes(1);
  });


  it('does not open link when clicking card without link', () => {
    const openMock = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(<NotSureSection title="Not Sure" items={mockItems} />);

    const card3 = screen.getByText('Recommendation 3').parentElement;
    fireEvent.click(card3!);

    expect(openMock).not.toHaveBeenCalled();
  });

  it('renders image when provided', () => {
    const itemsWithImage = [
      {
        ...mockItems[0],
        image: {
          url: '/test-image.jpg',
          alt: 'Test Image',
        },
      },
    ];

    render(<NotSureSection title="Not Sure" items={itemsWithImage} />);

    const image = screen.getByAltText('Test Image');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', expect.stringContaining('test-image.jpg'));
  });

  it('uses title as alt text when image alt is not provided', () => {
    const itemsWithImage = [
      {
        ...mockItems[0],
        image: {
          url: '/test-image.jpg',
          alt: null,
        },
      },
    ];

    render(<NotSureSection title="Not Sure" items={itemsWithImage} />);

    const image = screen.getByAltText('Recommendation 1');
    expect(image).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(<NotSureSection title="Not Sure" items={mockItems} />);
    expect(screen.getByText('Description 1')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <NotSureSection title="Not Sure" items={mockItems} className="custom-class" />,
    );

    const rootElement = container.firstChild;
    expect(rootElement).toHaveClass('custom-class');
  });
});
