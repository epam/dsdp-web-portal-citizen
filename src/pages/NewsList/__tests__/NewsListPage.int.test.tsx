import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { useSelector, useDispatch } from 'react-redux';
import NewsListPage from '../NewsListPage';

vi.mock('react-redux', async (importOriginal) => {
  const redux = await importOriginal<typeof import('react-redux')>();
  return { ...redux, useSelector: vi.fn(), useDispatch: vi.fn() };
});

const mockUseSearchParams = vi.fn(() => [new URLSearchParams(''), vi.fn()] as const);

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useSearchParams: (...args: unknown[]) => mockUseSearchParams(...args),
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ login: vi.fn() }),
}));

vi.mock('components/Layouts/Public/PublicPage', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children }: { children: React.ReactNode }) => (
      ReactModule.createElement('div', { 'data-xpath': 'public-layout' }, children)
    ),
  };
});

vi.mock('components/EntityBreadcrumbs', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: () => ReactModule.createElement('nav', { 'data-xpath': 'breadcrumbs' }),
  };
});

vi.mock('components/NewsCard', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ article }: { article: { documentId: string; title: string } }) => (
      ReactModule.createElement('div', { 'data-xpath': 'news-card', 'data-id': article.documentId }, article.title)
    ),
  };
});

vi.mock('components/FeaturedArticleCard', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ article }: { article: { documentId: string; title: string } }) => (
      ReactModule.createElement('div', { 'data-xpath': 'featured-card', 'data-id': article.documentId }, article.title)
    ),
  };
});

vi.mock('components/Pagination', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ page, pageCount }: { page: number; pageCount: number }) => (
      ReactModule.createElement('nav', {
        'data-xpath': 'pagination',
        'data-page': page,
        'data-page-count': pageCount,
      })
    ),
  };
});

vi.mock('store/cmsContent', async () => {
  const paginatedActionCreator = (payload: unknown) => ({
    type: 'cmsContent/getArticlesPaginatedRequest',
    payload,
  });
  paginatedActionCreator.type = 'cmsContent/getArticlesPaginatedRequest';

  const globalSettingsActionCreator = () => ({
    type: 'cmsContent/getGlobalContentSettingsRequest',
  });
  globalSettingsActionCreator.type = 'cmsContent/getGlobalContentSettingsRequest';

  return {
    getArticlesPaginatedRequest: paginatedActionCreator,
    getGlobalContentSettingsRequest: globalSettingsActionCreator,
    selectArticles: vi.fn(),
    selectFeaturedArticle: vi.fn(),
    selectArticlesPagination: vi.fn(),
    selectArticlesPaginatedIsLoading: vi.fn(),
    selectArticlesPaginatedIsLoaded: vi.fn(),
  };
});

vi.mock('constants/routes', () => ({
  APP_URL_PREFIX: '',
  ROUTES: { HOME: '/', NEWS_LIST: '/articles', ARTICLE_DESCRIPTION: '/articles/:articleId' },
}));

const useDispatchMock = vi.mocked(useDispatch);
const useSelectorMock = vi.mocked(useSelector);

const buildArticle = (id: number) => ({
  id,
  documentId: `doc-${id}`,
  title: `Article ${id}`,
  content: 'Content',
  description: `Description ${id}`,
  date: `2024-01-${String(id).padStart(2, '0')}T00:00:00.000Z`,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  publishedAt: '2024-01-01T00:00:00.000Z',
  locale: 'en',
  poster: null,
  action: null,
  news_author: { id: 1, documentId: 'a1', username: 'author' },
  categories: [],
});

describe('NewsListPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDispatchMock.mockReturnValue(dispatchMock);
  });

  it('dispatches getArticlesPaginatedRequest on mount', () => {
    useSelectorMock.mockReturnValue([] as unknown);
    render(<NewsListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getArticlesPaginatedRequest' }),
    );
  });

  it('dispatches getGlobalContentSettingsRequest on mount', () => {
    useSelectorMock.mockReturnValue([] as unknown);
    render(<NewsListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getGlobalContentSettingsRequest' }),
    );
  });

  it('renders breadcrumbs', () => {
    useSelectorMock.mockReturnValue([]);
    render(<NewsListPage />);
    expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
  });

  it('renders page title', () => {
    useSelectorMock.mockReturnValue([]);
    render(<NewsListPage />);
    expect(screen.getByText('pages:newsListPage.title')).toBeInTheDocument();
  });

  it('shows empty state message when no articles', () => {
    useSelectorMock
      .mockReturnValueOnce([]) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce(null) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(screen.getByText('emptyState.news.title')).toBeInTheDocument();
  });

  it('does not show empty state before first load completes', () => {
    useSelectorMock
      .mockReturnValueOnce([]) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce(null) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(false); // selectArticlesPaginatedIsLoaded (not yet loaded)
    render(<NewsListPage />);
    expect(screen.queryByText('emptyState.news.title')).not.toBeInTheDocument();
  });

  it('renders FeaturedArticleCard when featuredArticle is in store', () => {
    const articles = [buildArticle(1), buildArticle(2), buildArticle(3)];
    useSelectorMock
      .mockReturnValueOnce(articles) // selectArticles
      .mockReturnValueOnce(buildArticle(1)) // selectFeaturedArticle
      .mockReturnValueOnce({
        page: 1, pageSize: 10, pageCount: 1, total: 3,
      }) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(screen.getByTestId('featured-card')).toBeInTheDocument();
    expect(screen.getByTestId('featured-card')).toHaveAttribute('data-id', 'doc-1');
  });

  it('renders NewsCards excluding the featuredArticle', () => {
    const articles = [buildArticle(1), buildArticle(2), buildArticle(3)];
    useSelectorMock
      .mockReturnValueOnce(articles) // selectArticles
      .mockReturnValueOnce(buildArticle(1)) // selectFeaturedArticle
      .mockReturnValueOnce({
        page: 1, pageSize: 10, pageCount: 1, total: 3,
      }) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    const newsCards = screen.getAllByTestId('news-card');
    expect(newsCards).toHaveLength(2);
    expect(newsCards[0]).toHaveAttribute('data-id', 'doc-2');
    expect(newsCards[1]).toHaveAttribute('data-id', 'doc-3');
  });

  it('renders all articles as NewsCards when no featuredArticle in store', () => {
    const articles = [buildArticle(4), buildArticle(5)];
    useSelectorMock
      .mockReturnValueOnce(articles) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce({
        page: 1, pageSize: 10, pageCount: 1, total: 2,
      }) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(screen.queryByTestId('featured-card')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('news-card')).toHaveLength(2);
  });

  it('renders all articles as NewsCards on page 2 (no featured card)', () => {
    mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('page=2'), vi.fn()] as const);
    const articles = [buildArticle(4), buildArticle(5)];
    useSelectorMock
      .mockReturnValueOnce(articles) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce({
        page: 2, pageSize: 10, pageCount: 2, total: 12,
      }) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(screen.queryByTestId('featured-card')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('news-card')).toHaveLength(2);
  });

  it('renders Pagination when pageCount > 1', () => {
    const articles = [buildArticle(1)];
    useSelectorMock
      .mockReturnValueOnce(articles) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce({
        page: 1, pageSize: 10, pageCount: 3, total: 25,
      }) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
    expect(screen.getByTestId('pagination')).toHaveAttribute('data-page-count', '3');
  });

  it('dispatches getArticlesPaginatedRequest with excludeDocumentId when featuredArticle is set', () => {
    const featured = buildArticle(1);
    useSelectorMock
      .mockReturnValueOnce([featured]) // selectArticles
      .mockReturnValueOnce(featured) // selectFeaturedArticle
      .mockReturnValueOnce(null) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(false); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cmsContent/getArticlesPaginatedRequest',
        payload: expect.objectContaining({ excludeDocumentId: 'doc-1' }),
      }),
    );
  });

  it('dispatches getArticlesPaginatedRequest without excludeDocumentId when no featuredArticle', () => {
    useSelectorMock
      .mockReturnValueOnce([]) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce(null) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(false); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cmsContent/getArticlesPaginatedRequest',
        payload: expect.not.objectContaining({ excludeDocumentId: expect.anything() }),
      }),
    );
  });

  it('does not render Pagination when pageCount is 1', () => {
    const articles = [buildArticle(1)];
    useSelectorMock
      .mockReturnValueOnce(articles) // selectArticles
      .mockReturnValueOnce(null) // selectFeaturedArticle
      .mockReturnValueOnce({
        page: 1, pageSize: 10, pageCount: 1, total: 5,
      }) // selectArticlesPagination
      .mockReturnValueOnce(false) // selectArticlesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectArticlesPaginatedIsLoaded
    render(<NewsListPage />);
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });
});
