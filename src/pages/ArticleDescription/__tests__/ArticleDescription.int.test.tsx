import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  getArticleByIdRequest,
  getRelatedArticlesRequest,
} from 'store/cmsContent';
import {
  portalRender,
  screen,
} from '#shared/utils/testUtils';
import type { Article } from 'api/cms';

import ArticleDescription from '../index';

const mockLogin = vi.hoisted(() => vi.fn());

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children, isLoading }: {
    children: React.ReactNode;
    isLoading: boolean;
  }) => (
    <div data-xpath="public-layout" data-loading={isLoading}>
      <button onClick={mockLogin}>Login</button>
      {children}
    </div>
  ),
}));

vi.mock('components/EntityBreadcrumbs', () => ({
  default: ({ items }: { items: { label: string }[] }) => (
    <nav data-xpath="breadcrumbs">
      {items.map((item) => <span key={item.label}>{item.label}</span>)}
    </nav>
  ),
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: { children: string }) => (
    <div data-xpath="markdown">{children}</div>
  ),
}));

vi.mock('components/TagsContainer', () => ({
  default: ({ categories }: { categories: { id: string | number; name: string }[] }) => (
    <div data-xpath="tags-container">
      {categories.map((t) => <span key={t.id}>{t.name}</span>)}
    </div>
  ),
}));

vi.mock('components/MoreArticlesSection', () => ({
  default: ({ articles }: { articles: Article[] }) => (
    <div data-xpath="more-articles">{articles.length} articles</div>
  ),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('#web-components/components/Divider', () => ({
  default: () => <hr />,
}));

vi.mock('#web-components/components/Icons/UserIcon', () => ({
  default: () => <svg data-xpath="user-icon" />,
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ login: mockLogin, logout: vi.fn(), authenticated: false }),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', options: { nsSeparator: ':' } },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useParams: () => ({ articleId: 'test-article-123' }),
    useNavigate: () => vi.fn(),
  };
});

const mockArticle: Article = {
  id: 1,
  documentId: 'test-article-123',
  title: 'Test Article Title',
  content: '## Article content',
  description: 'Short article description',
  date: '2024-01-15T10:00:00Z',
  createdAt: '2024-01-01',
  updatedAt: '2024-01-02',
  publishedAt: '2024-01-15',
  locale: 'en',
  poster: null,
  action: null,
  news_author: {
    id: 1, documentId: 'author-1', username: 'johndoe', firstname: 'John', lastname: 'Doe',
  },
  categories: [{ id: 1, documentId: 'cat-1', name: 'Technology' }],
  tags: [],
};

const createMockState = (
  currentArticle: Article | null = null,
  relatedArticles: Article[] = [],
  isLoading = false,
) => getCommonReduxMockState({
  cmsContent: {
    guides: [],
    services: [],
    articles: [],
    currentArticle,
    currentService: null,
    searchResults: null,
    relatedArticles,
  },
  asyncAction: {
    asyncActionMap: {
      'cmsContent/getArticleById': {
        isLoading,
        isLoaded: !isLoading && currentArticle !== null,
        error: null,
      },
    },
  },
});

const defaultLocation = { pathname: '/articles/test-article-123' };

describe('ArticleDescription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global as unknown as { ENVIRONMENT_VARIABLES: { apiUrl: string } }).ENVIRONMENT_VARIABLES = {
      apiUrl: 'http://localhost:8080',
    };
  });

  describe('initial render', () => {
    it('dispatches getArticleByIdRequest on mount', () => {
      const dispatchMock = vi.fn();
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(),
        dispatchMock,
        locationSettings: defaultLocation,
      });

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getArticleByIdRequest.type,
          payload: 'test-article-123',
        }),
      );
    });

    it('passes isLoading to PublicLayout', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(null, [], true),
        locationSettings: defaultLocation,
      });

      expect(screen.getByTestId('public-layout')).toHaveAttribute('data-loading', 'true');
    });

    it('renders without crashing when article is null', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(null),
        locationSettings: defaultLocation,
      });

      expect(screen.getByTestId('public-layout')).toBeInTheDocument();
    });
  });

  describe('article content', () => {
    it('renders article title when article is loaded', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        locationSettings: defaultLocation,
      });

      // Title appears in both breadcrumbs and heading — verify at least one is present
      expect(screen.getAllByText('Test Article Title').length).toBeGreaterThanOrEqual(1);
    });

    it('renders article description when available', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        locationSettings: defaultLocation,
      });

      expect(screen.getByText('Short article description')).toBeInTheDocument();
    });

    it('renders article content via Markdown', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        locationSettings: defaultLocation,
      });

      expect(screen.getByTestId('markdown')).toBeInTheDocument();
    });

    it('renders author name', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        locationSettings: defaultLocation,
      });

      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders category tags', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        locationSettings: defaultLocation,
      });

      expect(screen.getByTestId('tags-container')).toBeInTheDocument();
      expect(screen.getByText('Technology')).toBeInTheDocument();
    });

    it('renders fallback user icon when author has no avatar', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        locationSettings: defaultLocation,
      });

      expect(screen.getByTestId('user-icon')).toBeInTheDocument();
    });
  });

  describe('related articles', () => {
    it('dispatches getRelatedArticlesRequest when article is loaded', () => {
      const dispatchMock = vi.fn();
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle),
        dispatchMock,
        locationSettings: defaultLocation,
      });

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getRelatedArticlesRequest.type,
          payload: 'test-article-123',
        }),
      );
    });

    it('renders related articles section when related articles are present', () => {
      const related = [{ ...mockArticle, id: 2, documentId: 'other-article' }];
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle, related),
        locationSettings: defaultLocation,
      });

      expect(screen.getByTestId('more-articles')).toBeInTheDocument();
    });

    it('does not render related articles section when empty', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(mockArticle, []),
        locationSettings: defaultLocation,
      });

      expect(screen.queryByTestId('more-articles')).not.toBeInTheDocument();
    });
  });

  describe('login', () => {
    it('calls login when login button is clicked', () => {
      portalRender(<ArticleDescription />, {
        preloadedState: createMockState(),
        locationSettings: defaultLocation,
      });

      screen.getByText('Login').click();

      expect(mockLogin).toHaveBeenCalled();
    });
  });
});
