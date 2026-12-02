import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import GuideHeader from '../GuideHeader';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => (
      opts?.count !== undefined ? `${key}:${opts.count}` : key
    ),
    i18n: { language: 'en' },
  }),
}));

vi.mock('constants/baseUrl', () => ({
  CMS_UPLOADS_API_APPENDIX: 'uploads',
}));

vi.mock('components/TagsContainer', () => ({
  default: ({ categories, className }: {
    categories: Array<{ id: number; documentId: string; name: string }>;
    className?: string;
  }) => {
    const MAX_VISIBLE = 2;
    const visible = categories.slice(0, MAX_VISIBLE);
    const overflow = categories.length - MAX_VISIBLE;
    return React.createElement(
      'div',
      { className },
      ...visible.map((cat) => React.createElement('span', { key: cat.id }, cat.name)),
      overflow > 0 ? React.createElement('span', { key: 'overflow' }, `+${overflow}`) : null,
    );
  },
}));

const baseGuide = {
  id: 1,
  documentId: 'guide-1',
  title: 'Guide Title',
  description: 'Guide description text',
  timeToRead: 5,
  categories: [] as { id: number; documentId: string; name: string }[],
  videoUrl: null as string | null,
  duration: null as string | null,
  picture: null as { url: string; alt: string | null; formats?: object } | null,
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-02-20T00:00:00.000Z',
  publishedAt: '2024-01-15T00:00:00.000Z',
  locale: 'en',
};

describe('GuideHeader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders guide description', () => {
    render(<GuideHeader guide={baseGuide as any} />);
    expect(screen.getByText('Guide description text')).toBeInTheDocument();
  });

  it('shows article type label when no videoUrl', () => {
    render(<GuideHeader guide={baseGuide as any} />);
    expect(screen.getByText('pages:guideDescriptionPage.typeArticle')).toBeInTheDocument();
  });

  it('shows video type label when videoUrl is set', () => {
    const guide = { ...baseGuide, videoUrl: 'https://youtube.com/watch?v=abc123' };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.getByText('pages:guideDescriptionPage.typeVideo')).toBeInTheDocument();
  });

  it('renders read time for article', () => {
    render(<GuideHeader guide={baseGuide as any} />);
    expect(screen.getByText('pages:guideDescriptionPage.readTime:5')).toBeInTheDocument();
  });

  it('does not render read time when timeToRead is 0', () => {
    const guide = { ...baseGuide, timeToRead: 0 };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.queryByText(/readTime/)).not.toBeInTheDocument();
  });

  it('renders duration label for video', () => {
    const guide = {
      ...baseGuide,
      videoUrl: 'https://youtube.com/watch?v=abc',
      duration: '10:30',
    };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.getByText('10:30')).toBeInTheDocument();
    expect(screen.getByText('pages:guideDescriptionPage.durationLabel')).toBeInTheDocument();
  });

  it('renders category chips', () => {
    const guide = {
      ...baseGuide,
      categories: [
        { id: 1, documentId: 'cat-1', name: 'Tax' },
        { id: 2, documentId: 'cat-2', name: 'Legal' },
      ],
    };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.getByText('Tax')).toBeInTheDocument();
    expect(screen.getByText('Legal')).toBeInTheDocument();
  });

  it('shows overflow chip when more than 2 categories', () => {
    const guide = {
      ...baseGuide,
      categories: [
        { id: 1, documentId: 'cat-1', name: 'Tax' },
        { id: 2, documentId: 'cat-2', name: 'Legal' },
        { id: 3, documentId: 'cat-3', name: 'Finance' },
      ],
    };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.getByText('+1')).toBeInTheDocument();
    expect(screen.queryByText('Finance')).not.toBeInTheDocument();
  });

  it('does not show overflow chip when 2 or fewer categories', () => {
    const guide = {
      ...baseGuide,
      categories: [
        { id: 1, documentId: 'cat-1', name: 'Tax' },
        { id: 2, documentId: 'cat-2', name: 'Legal' },
      ],
    };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('renders YouTube iframe for video guide (watch URL)', () => {
    const guide = { ...baseGuide, videoUrl: 'https://youtube.com/watch?v=abc123' };
    render(<GuideHeader guide={guide as any} />);
    const iframe = screen.getByTitle('Guide Title');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/abc123');
  });

  it('renders YouTube iframe for short URL format', () => {
    const guide = { ...baseGuide, videoUrl: 'https://youtu.be/xyz789' };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.getByTitle('Guide Title')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/xyz789',
    );
  });

  it('renders picture image when no videoUrl', () => {
    const guide = {
      ...baseGuide,
      picture: { url: '/img/guide.jpg', alt: 'Guide Image', formats: {} },
    };
    render(<GuideHeader guide={guide as any} />);
    const img = screen.getByAltText('Guide Image');
    expect(img).toHaveAttribute('src', '/uploads/img/guide.jpg');
  });

  it('uses guide title as alt text when picture alt is null', () => {
    const guide = {
      ...baseGuide,
      picture: { url: '/img/guide.jpg', alt: null, formats: {} },
    };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.getByAltText('Guide Title')).toBeInTheDocument();
  });

  it('does not render description when empty string', () => {
    const guide = { ...baseGuide, description: '' };
    render(<GuideHeader guide={guide as any} />);
    expect(screen.queryByText('Guide description text')).not.toBeInTheDocument();
  });
});
