import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import MoreArticlesSection from '../MoreArticlesSection';

const navigateMock = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

vi.mock('components/Carousel', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      children, selectedItem, slideAlignment, centerSlidePercentage,
    }: {
      children: React.ReactNode;
      selectedItem?: number;
      slideAlignment?: string;
      centerSlidePercentage?: number;
    }) => (
      ReactModule.createElement(
        'div',
        {
          'data-xpath': 'carousel',
          'data-selected-item': String(selectedItem ?? ''),
          'data-slide-alignment': slideAlignment ?? '',
          'data-center-slide-percentage': String(centerSlidePercentage ?? ''),
        },
        children,
      )
    ),
  };
});

vi.mock('components/NewsCard', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      article, onClick,
    }: {
      article: { documentId: string; title: string };
      onClick: () => void;
    }) => (
      ReactModule.createElement(
        'button',
        {
          type: 'button',
          'data-xpath': `news-card-${article.documentId}`,
          onClick,
        },
        article.title,
      )
    ),
  };
});

vi.mock('constants/routes', () => ({
  ROUTES: { ARTICLE_DESCRIPTION: '/articles/:articleId' },
}));

const buildArticle = (id: number) => ({
  id,
  documentId: `doc-${id}`,
  title: `Article ${id}`,
  content: 'content',
  description: null,
  date: '2024-01-01T00:00:00.000Z',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  publishedAt: '2024-01-01T00:00:00.000Z',
  locale: 'en',
  poster: null,
  action: null,
  news_author: { id: 1, documentId: 'a1', username: 'author' },
  categories: [],
  tags: [],
});

const buildArticles = (count: number) => Array.from({ length: count }, (_, i) => buildArticle(i + 1)) as any;

describe('MoreArticlesSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when articles array is empty', () => {
    const { container } = render(<MoreArticlesSection articles={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders article cards when articles are provided', () => {
    render(<MoreArticlesSection articles={buildArticles(2)} />);
    expect(screen.getByText('Article 1')).toBeInTheDocument();
    expect(screen.getByText('Article 2')).toBeInTheDocument();
  });

  it('renders the section title', () => {
    render(<MoreArticlesSection articles={buildArticles(1)} />);
    expect(screen.getByText('moreArticles.title')).toBeInTheDocument();
  });

  it('renders prev and next navigation buttons', () => {
    render(<MoreArticlesSection articles={buildArticles(5)} />);

    // Buttons appear twice: once above (desktop) and once below (mobile)
    expect(screen.getAllByLabelText('moreArticles.prevAriaLabel').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText('moreArticles.nextAriaLabel').length).toBeGreaterThan(0);
  });

  it('disables the prev button on initial render', () => {
    render(<MoreArticlesSection articles={buildArticles(5)} />);

    screen.getAllByLabelText('moreArticles.prevAriaLabel').forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it('advances the carousel selectedItem when next is clicked', () => {
    render(<MoreArticlesSection articles={buildArticles(10)} />);

    expect(screen.getByTestId('carousel').getAttribute('data-selected-item')).toBe('0');

    fireEvent.click(screen.getAllByLabelText('moreArticles.nextAriaLabel')[0]);

    expect(screen.getByTestId('carousel').getAttribute('data-selected-item')).toBe('1');
  });

  it('navigates to the article description when a card is clicked', () => {
    render(<MoreArticlesSection articles={buildArticles(2)} />);

    fireEvent.click(screen.getByTestId('news-card-doc-1'));

    expect(navigateMock).toHaveBeenCalledWith('/articles/doc-1');
  });

  it('passes start alignment and a positive centerSlidePercentage to the carousel', () => {
    render(<MoreArticlesSection articles={buildArticles(3)} />);

    const carousel = screen.getByTestId('carousel');
    expect(carousel.getAttribute('data-slide-alignment')).toBe('start');
    expect(Number(carousel.getAttribute('data-center-slide-percentage'))).toBeGreaterThan(0);
  });
});
