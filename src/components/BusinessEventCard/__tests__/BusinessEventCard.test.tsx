import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import BusinessEventCard from '../BusinessEventCard';

const mockEvent = {
  id: 1,
  documentId: 'evt1',
  name: 'Business Event 1',
  description: 'Event description',
  logo: { url: '/event-logo.png', alt: 'Event Logo' },
  bulletPoints: [
    { id: 1, value: 'Point 1' },
    { id: 2, value: 'Point 2' },
  ],
  services: [],
};

describe('BusinessEventCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders event name and description', () => {
    render(<BusinessEventCard event={mockEvent as any} />);
    expect(screen.getByText('Business Event 1')).toBeInTheDocument();
    expect(screen.getByText('Event description')).toBeInTheDocument();
  });

  it('renders bullet points', () => {
    render(<BusinessEventCard event={mockEvent as any} />);
    expect(screen.getByText('Point 1')).toBeInTheDocument();
    expect(screen.getByText('Point 2')).toBeInTheDocument();
  });

  it('renders image when logo is provided', () => {
    render(<BusinessEventCard event={mockEvent as any} />);
    const img = screen.getByAltText('Event Logo');
    expect(img).toBeInTheDocument();
  });

  it('renders the placeholder instead of an image when logo is null', () => {
    const eventNoLogo = { ...mockEvent, logo: null };
    const { container } = render(<BusinessEventCard event={eventNoLogo as any} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.querySelector('svg[aria-hidden], [aria-hidden="true"] svg')).toBeInTheDocument();
  });

  it('renders see more button when both onSeeMore and seeMoreCaption are provided', () => {
    const onSeeMore = vi.fn();
    render(
      <BusinessEventCard
        event={mockEvent as any}
        onSeeMore={onSeeMore}
        seeMoreCaption="See more details"
      />,
    );
    expect(screen.getByText('See more details')).toBeInTheDocument();
  });

  it('calls onSeeMore when see more button is clicked', () => {
    const onSeeMore = vi.fn();
    render(
      <BusinessEventCard
        event={mockEvent as any}
        onSeeMore={onSeeMore}
        seeMoreCaption="See more"
      />,
    );
    fireEvent.click(screen.getByText('See more'));
    expect(onSeeMore).toHaveBeenCalled();
  });

  it('calls onSeeMore when the card body is clicked', () => {
    const onSeeMore = vi.fn();
    render(
      <BusinessEventCard
        event={mockEvent as any}
        onSeeMore={onSeeMore}
        seeMoreCaption="See more"
      />,
    );
    fireEvent.click(screen.getByText('Event description'));
    expect(onSeeMore).toHaveBeenCalledTimes(1);
  });

  it('calls onSeeMore once when the see more button is clicked', () => {
    const onSeeMore = vi.fn();
    render(
      <BusinessEventCard
        event={mockEvent as any}
        onSeeMore={onSeeMore}
        seeMoreCaption="See more"
      />,
    );
    fireEvent.click(screen.getByText('See more'));
    expect(onSeeMore).toHaveBeenCalledTimes(1);
  });

  it('does not render see more button when onSeeMore is missing', () => {
    render(<BusinessEventCard event={mockEvent as any} seeMoreCaption="See more" />);
    expect(screen.queryByText('See more')).toBeNull();
  });

  it('does not render see more button when seeMoreCaption is missing', () => {
    render(<BusinessEventCard event={mockEvent as any} onSeeMore={vi.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders without bullet points when list is empty', () => {
    const eventNoBullets = { ...mockEvent, bulletPoints: [] };
    render(<BusinessEventCard event={eventNoBullets as any} />);
    expect(screen.getByText('Business Event 1')).toBeInTheDocument();
    expect(screen.queryByText('Point 1')).toBeNull();
  });
});
