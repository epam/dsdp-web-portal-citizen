import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import type { FeaturedArticle } from 'api/cms';
import FeaturedArticleCard from '../FeaturedArticleCard';

vi.mock('../FeaturedArticleCard.styles', () => ({ default: () => ({}) }));

vi.mock('utils/markdown', () => ({
  stripMarkdown: (text: string) => `stripped:${text}`,
}));

vi.mock('#web-components/components/Typography', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children, className }: { children: React.ReactNode; className?: string }) => (
      ReactModule.createElement('p', { className }, children)
    ),
  };
});

vi.mock('components/TagsContainer', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ categories }: { categories: Array<{ id: number; name: string }> }) => (
      ReactModule.createElement('div', { 'data-xpath': 'tags-container', 'data-count': categories.length })
    ),
  };
});

vi.mock('constants/baseUrl', () => ({
  CMS_UPLOADS_API_APPENDIX: 'uploads',
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: 'en' } }),
}));

const mockArticle: FeaturedArticle = {
  id: 1,
  documentId: 'abc123',
  title: 'Featured Article Title',
  content: 'Content body',
  description: 'Short description of the article',
  date: '2024-01-15T00:00:00.000Z',
  poster: {
    url: '/poster.jpg',
    alt: 'Poster description',
    formats: {
      medium: '/poster-medium.jpg',
    },
  },
  categories: [
    { id: 1, documentId: 'cat1', name: 'Category 1' },
    { id: 2, documentId: 'cat2', name: 'Category 2' },
  ],
};

describe('FeaturedArticleCard', () => {
  const onClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders article title', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    expect(screen.getByText('Featured Article Title')).toBeInTheDocument();
  });

  it('renders article description', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    expect(screen.getByText('Short description of the article')).toBeInTheDocument();
  });

  it('renders stripped content as fallback when description is null', () => {
    const articleWithoutDesc = { ...mockArticle, description: null };
    render(<FeaturedArticleCard article={articleWithoutDesc} onClick={onClick} />);
    expect(screen.queryByText('Short description of the article')).not.toBeInTheDocument();
    expect(screen.getByText('stripped:Content body')).toBeInTheDocument();
  });

  it('does not render description section when both description and content are empty', () => {
    const articleEmpty = { ...mockArticle, description: null, content: '' };
    render(<FeaturedArticleCard article={articleEmpty} onClick={onClick} />);
    expect(screen.queryByText(/stripped:/)).not.toBeInTheDocument();
  });

  it('renders poster image with medium format url', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/uploads/poster-medium.jpg');
    expect(img).toHaveAttribute('alt', 'Poster description');
  });

  it('falls back to original url when medium format is missing', () => {
    const articleNoPoster = {
      ...mockArticle,
      poster: {
        url: '/poster.jpg',
        alt: null,
      },
    };
    render(<FeaturedArticleCard article={articleNoPoster} onClick={onClick} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/uploads/poster.jpg');
    expect(img).toHaveAttribute('alt', 'Featured Article Title');
  });

  it('does not render image when poster is null', () => {
    const articleNoPoster = { ...mockArticle, poster: null };
    render(<FeaturedArticleCard article={articleNoPoster} onClick={onClick} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders TagsContainer when categories exist', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    expect(screen.getByTestId('tags-container')).toBeInTheDocument();
  });

  it('does not render TagsContainer when categories are empty', () => {
    const articleNoCategories = { ...mockArticle, categories: [] };
    render(<FeaturedArticleCard article={articleNoCategories} onClick={onClick} />);
    expect(screen.queryByTestId('tags-container')).not.toBeInTheDocument();
  });

  it('calls onClick when card is clicked', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('calls onClick on Enter key press', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('calls onClick on Space key press', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick on unrelated key press', () => {
    render(<FeaturedArticleCard article={mockArticle} onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Tab' });
    expect(onClick).not.toHaveBeenCalled();
  });
});
