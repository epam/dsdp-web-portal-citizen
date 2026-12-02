import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import FeaturedGuideCard from '../FeaturedGuideCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => (opts?.count !== undefined ? `${key}:${opts.count}` : key),
    i18n: { language: 'en' },
  }),
}));

vi.mock('components/TagsContainer', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ categories }: { categories: Array<{ name: string }> }) => (
      ReactModule.createElement(
        'div',
        { 'data-xpath': 'tags-container' },
        categories.map((c) => c.name).join(','),
      )
    ),
  };
});

const buildGuide = (overrides = {}) => ({
  id: 1,
  documentId: 'guide-doc-1',
  title: 'Test Guide Title',
  description: 'Guide description text',
  timeToRead: 5,
  picture: null,
  categories: [],
  ...overrides,
});

describe('FeaturedGuideCard', () => {
  const onClickMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders guide title', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    expect(screen.getByText('Test Guide Title')).toBeInTheDocument();
  });

  it('renders guide description', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    expect(screen.getByText('Guide description text')).toBeInTheDocument();
  });

  it('renders read time when timeToRead > 0', () => {
    render(<FeaturedGuideCard guide={buildGuide({ timeToRead: 7 }) as any} onClick={onClickMock} />);
    expect(screen.getByText('guidesList.readTime:7')).toBeInTheDocument();
  });

  it('does not render read time when timeToRead is 0', () => {
    render(<FeaturedGuideCard guide={buildGuide({ timeToRead: 0 }) as any} onClick={onClickMock} />);
    expect(screen.queryByText(/readTime/)).not.toBeInTheDocument();
  });

  it('calls onClick when card is clicked', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });

  it('calls onClick when Enter key is pressed', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });

  it('calls onClick when Space key is pressed', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick for other key presses', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Tab' });
    expect(onClickMock).not.toHaveBeenCalled();
  });

  it('renders picture when guide has picture', () => {
    const guide = buildGuide({
      picture: { url: '/uploads/pic.jpg', alt: 'pic alt', formats: {} },
    });
    render(<FeaturedGuideCard guide={guide as any} onClick={onClickMock} />);
    const img = screen.getByAltText('pic alt') as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.src).toContain('/uploads/pic.jpg');
  });

  it('uses large format when available', () => {
    const guide = buildGuide({
      picture: { url: '/uploads/pic.jpg', alt: null, formats: { large: '/uploads/pic_large.jpg' } },
    });
    render(<FeaturedGuideCard guide={guide as any} onClick={onClickMock} />);
    const img = screen.getByAltText('Test Guide Title') as HTMLImageElement;
    expect(img.src).toContain('/uploads/pic_large.jpg');
  });

  it('does not render picture when guide has no picture', () => {
    render(<FeaturedGuideCard guide={buildGuide({ picture: null }) as any} onClick={onClickMock} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders icon badge with svg icon', () => {
    render(<FeaturedGuideCard guide={buildGuide() as any} onClick={onClickMock} />);
    expect(screen.getByRole('button').querySelector('svg')).toBeInTheDocument();
  });

  it('renders TagsContainer when guide has categories', () => {
    const guide = buildGuide({
      categories: [
        { id: 1, documentId: 'cat-1', name: 'Business' },
        { id: 2, documentId: 'cat-2', name: 'Finance' },
      ],
    });
    render(<FeaturedGuideCard guide={guide as any} onClick={onClickMock} />);
    expect(screen.getByTestId('tags-container')).toBeInTheDocument();
    expect(screen.getByText('Business,Finance')).toBeInTheDocument();
  });

  it('does not render TagsContainer when categories is empty', () => {
    render(<FeaturedGuideCard guide={buildGuide({ categories: [] }) as any} onClick={onClickMock} />);
    expect(screen.queryByTestId('tags-container')).not.toBeInTheDocument();
  });
});
