import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { useSelector, useDispatch } from 'react-redux';
import { useMediaQuery } from '@material-ui/core';
import { SEARCH_PAGE_SIZE } from 'api/search';
import type { SearchResultItem as SearchResultItemType } from 'api/search';
import SearchPage from '../SearchPage';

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

let currentLanguage = 'en';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { get language() { return currentLanguage; } },
  }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

vi.mock('@material-ui/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@material-ui/core')>();
  return { ...actual, useMediaQuery: vi.fn() };
});

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ login: vi.fn() }),
}));

vi.mock('components/Layouts/Public/PublicPage', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      children, isLoading, error,
    }: { children: React.ReactNode; isLoading?: boolean; error?: unknown }) => (
      ReactModule.createElement('div', {
        'data-xpath': 'public-layout',
        'data-loading': String(!!isLoading),
        'data-error': error ? 'true' : 'false',
      }, children)
    ),
  };
});

vi.mock('components/EntityBreadcrumbs', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: () => ReactModule.createElement('nav', { 'data-xpath': 'breadcrumbs' }),
  };
});

vi.mock('components/SearchInput', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ value, onSubmit }: { value?: string; onSubmit?: (v: string) => void }) => (
      ReactModule.createElement(
        'div',
        { 'data-xpath': 'search-input', 'data-value': value },
        ReactModule.createElement(
          'button',
          { type: 'button', onClick: () => onSubmit?.('business license') },
          'submit-search',
        ),
      )
    ),
  };
});

vi.mock('../components/FilterBar', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      type, category, published, onTypeChange, onCategoryChange, onPublishedChange,
    }: {
      type: string;
      category: string | null;
      published: string;
      onTypeChange: (v: string) => void;
      onCategoryChange: (v: string | null) => void;
      onPublishedChange: (v: string) => void;
    }) => ReactModule.createElement(
      'div',
      {
        'data-xpath': 'filter-bar',
        'data-type': type,
        'data-category': category ?? '',
        'data-published': published,
      },
      [
        ReactModule.createElement('button', {
          key: 'type', type: 'button', onClick: () => onTypeChange('service'),
        }, 'change-type'),
        ReactModule.createElement('button', {
          key: 'category', type: 'button', onClick: () => onCategoryChange('Health'),
        }, 'change-category'),
        ReactModule.createElement('button', {
          key: 'published', type: 'button', onClick: () => onPublishedChange('week'),
        }, 'change-published'),
      ],
    ),
  };
});

vi.mock('../components/ServiceBanner', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: () => ReactModule.createElement('div', { 'data-xpath': 'service-banner' }),
  };
});

vi.mock('../components/SearchEmptyState', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      initial, hasActiveFilters, onResetFilters,
    }: { initial?: boolean; hasActiveFilters?: boolean; onResetFilters?: () => void }) => (
      ReactModule.createElement(
        'div',
        {
          'data-xpath': 'search-empty-state',
          'data-initial': String(!!initial),
          'data-has-active-filters': String(!!hasActiveFilters),
        },
        onResetFilters
          ? ReactModule.createElement('button', { type: 'button', onClick: onResetFilters }, 'reset-filters')
          : null,
      )
    ),
  };
});

vi.mock('#web-components/components/Tag', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children }: { children: React.ReactNode }) => (
      ReactModule.createElement('span', null, children)
    ),
  };
});

vi.mock('../components/SearchResultItem', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ item }: { item: { documentId: string; title: string } }) => (
      ReactModule.createElement(
        'div',
        { 'data-xpath': 'search-result-item', 'data-id': item.documentId },
        item.title,
      )
    ),
  };
});

vi.mock('store/cmsContent', () => {
  const searchPageActionCreator = (payload: unknown) => ({ type: 'cmsContent/searchPageRequest', payload });
  searchPageActionCreator.type = 'cmsContent/searchPageRequest';

  const searchPageLoadMoreActionCreator = (payload: unknown) => (
    { type: 'cmsContent/searchPageLoadMoreRequest', payload }
  );
  searchPageLoadMoreActionCreator.type = 'cmsContent/searchPageLoadMoreRequest';

  const getServiceCategoriesActionCreator = () => ({ type: 'cmsContent/getServiceCategoriesRequest' });
  getServiceCategoriesActionCreator.type = 'cmsContent/getServiceCategoriesRequest';

  return {
    searchPageRequest: searchPageActionCreator,
    searchPageLoadMoreRequest: searchPageLoadMoreActionCreator,
    getServiceCategoriesRequest: getServiceCategoriesActionCreator,
    selectSearchPageItems: vi.fn(),
    selectSearchPageLoading: vi.fn(),
    selectSearchPageLoaded: vi.fn(),
    selectSearchPageHasMore: vi.fn(),
    selectSearchPageLoadMoreLoading: vi.fn(),
    selectSearchPageSearchAfter: vi.fn(),
    selectSearchPageError: vi.fn(),
    selectServiceCategories: vi.fn(),
  };
});

vi.mock('constants/routes', () => ({
  APP_URL_PREFIX: '',
  ROUTES: {
    HOME: '/',
    SEARCH: '/search',
    SERVICE_DESCRIPTION: '/services/:serviceId',
    GUIDE_DESCRIPTION: '/guides/:guideId',
    ARTICLE_DESCRIPTION: '/articles/:articleId',
    SERVICE_CATALOG: '/service-catalog',
  },
}));

const useDispatchMock = vi.mocked(useDispatch);
const useSelectorMock = vi.mocked(useSelector);
const useMediaQueryMock = vi.mocked(useMediaQuery);

const buildItem = (overrides: Partial<SearchResultItemType> = {}): SearchResultItemType => ({
  documentId: 'service-1-en',
  title: 'Business License',
  description: 'Apply for a business license',
  type: 'service',
  category: null,
  publishedAt: null,
  ...overrides,
});

const mockSelectors = (overrides: Partial<{
  items: SearchResultItemType[];
  isLoading: boolean;
  isLoaded: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  searchAfter: Array<string | number> | null;
  searchError: unknown;
  categoryOptions: unknown[];
}> = {}) => {
  const {
    items = [],
    isLoading = false,
    isLoaded = false,
    hasMore = false,
    isLoadingMore = false,
    searchAfter = null,
    searchError = null,
    categoryOptions = [],
  } = overrides;
  useSelectorMock
    .mockReturnValueOnce(items) // selectSearchPageItems
    .mockReturnValueOnce(isLoading) // selectSearchPageLoading
    .mockReturnValueOnce(isLoaded) // selectSearchPageLoaded
    .mockReturnValueOnce(hasMore) // selectSearchPageHasMore
    .mockReturnValueOnce(isLoadingMore) // selectSearchPageLoadMoreLoading
    .mockReturnValueOnce(searchAfter) // selectSearchPageSearchAfter
    .mockReturnValueOnce(searchError) // selectSearchPageError
    .mockReturnValueOnce(categoryOptions); // selectServiceCategories
};

describe('SearchPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    currentLanguage = 'en';
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), vi.fn()] as const);
    useDispatchMock.mockReturnValue(dispatchMock);
    useMediaQueryMock.mockReturnValue(false);
  });

  it('dispatches getServiceCategoriesRequest on mount', () => {
    mockSelectors();
    render(<SearchPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getServiceCategoriesRequest' }),
    );
  });

  it('does not dispatch searchPageRequest when query is empty', () => {
    mockSelectors();
    render(<SearchPage />);
    expect(dispatchMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/searchPageRequest' }),
    );
  });

  it('does not dispatch searchPageRequest when query is below minimum length', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=ab'), vi.fn()] as const);
    mockSelectors();
    render(<SearchPage />);
    expect(dispatchMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/searchPageRequest' }),
    );
  });

  it('dispatches searchPageRequest with query, type, category and published when query is valid', () => {
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license&type=service&category=Health&published=week'),
      vi.fn(),
    ] as const);
    mockSelectors();
    render(<SearchPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cmsContent/searchPageRequest',
        payload: {
          query: 'license',
          type: 'service',
          category: 'Health',
          published: 'week',
        },
      }),
    );
  });

  it('falls back to "all" for invalid type and published query params', () => {
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license&type=unknown&published=unknown'),
      vi.fn(),
    ] as const);
    mockSelectors();
    render(<SearchPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cmsContent/searchPageRequest',
        payload: expect.objectContaining({ type: 'all', published: 'all' }),
      }),
    );
  });

  it('shows the initial empty state when there is no query', () => {
    mockSelectors();
    render(<SearchPage />);
    const emptyState = screen.getByTestId('search-empty-state');
    expect(emptyState).toHaveAttribute('data-initial', 'true');
  });

  it('does not render the filter bar in the initial state', () => {
    mockSelectors();
    render(<SearchPage />);
    expect(screen.queryByTestId('filter-bar')).not.toBeInTheDocument();
  });

  it('shows the empty state with hasActiveFilters=false when a valid query returns no results', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ isLoaded: true, isLoading: false, items: [] });
    render(<SearchPage />);
    const emptyState = screen.getByTestId('search-empty-state');
    expect(emptyState).toHaveAttribute('data-initial', 'false');
    expect(emptyState).toHaveAttribute('data-has-active-filters', 'false');
  });

  it('does not render the filter bar when empty state has no active filters', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ isLoaded: true, isLoading: false, items: [] });
    render(<SearchPage />);
    expect(screen.queryByTestId('filter-bar')).not.toBeInTheDocument();
  });

  it('renders the filter bar when empty state has active filters', () => {
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license&type=service'), vi.fn(),
    ] as const);
    mockSelectors({ isLoaded: true, isLoading: false, items: [] });
    render(<SearchPage />);
    expect(screen.getByTestId('filter-bar')).toBeInTheDocument();
    expect(screen.getByTestId('search-empty-state')).toHaveAttribute('data-has-active-filters', 'true');
  });

  it('does not show the empty state while results are still loading', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ isLoaded: true, isLoading: true, items: [] });
    render(<SearchPage />);
    expect(screen.queryByTestId('search-empty-state')).not.toBeInTheDocument();
  });

  it('renders result items and the filter bar when results are present', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    const items = [buildItem({ documentId: 'service-1-en' }), buildItem({ documentId: 'service-2-en' })];
    mockSelectors({ isLoaded: true, items });
    render(<SearchPage />);
    expect(screen.getAllByTestId('search-result-item')).toHaveLength(2);
    expect(screen.getByTestId('filter-bar')).toBeInTheDocument();
    expect(screen.queryByTestId('search-empty-state')).not.toBeInTheDocument();
  });

  it('renders a single sidebar ServiceBanner on desktop with results', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ isLoaded: true, items: [buildItem()] });
    render(<SearchPage />);
    expect(screen.getAllByTestId('service-banner')).toHaveLength(1);
  });

  it('renders ServiceBanner in the initial state on mobile', () => {
    useMediaQueryMock.mockReturnValue(true);
    mockSelectors();
    render(<SearchPage />);
    expect(screen.getByTestId('service-banner')).toBeInTheDocument();
  });

  it('renders only the sidebar ServiceBanner in the initial state on desktop', () => {
    useMediaQueryMock.mockReturnValue(false);
    mockSelectors();
    render(<SearchPage />);
    // On desktop the sidebar ServiceBanner always renders; the mobile inline banner does not.
    expect(screen.getAllByTestId('service-banner')).toHaveLength(1);
  });

  it('inserts a ServiceBanner after the fifth item on mobile when there are more than five results', () => {
    useMediaQueryMock.mockReturnValue(true);
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    const items = Array.from({ length: 7 }, (_, i) => buildItem({ documentId: `service-${i}-en` }));
    mockSelectors({ isLoaded: true, items });
    render(<SearchPage />);
    const resultItems = screen.getAllByTestId('search-result-item');
    const banners = screen.getAllByTestId('service-banner');
    expect(resultItems).toHaveLength(7);
    expect(banners).toHaveLength(1);
  });

  it('appends a ServiceBanner after all items on mobile when there are five or fewer results', () => {
    useMediaQueryMock.mockReturnValue(true);
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    const items = Array.from({ length: 3 }, (_, i) => buildItem({ documentId: `service-${i}-en` }));
    mockSelectors({ isLoaded: true, items });
    render(<SearchPage />);
    expect(screen.getAllByTestId('search-result-item')).toHaveLength(3);
    expect(screen.getAllByTestId('service-banner')).toHaveLength(1);
  });

  it('shows the "show more" button when hasMore is true and page size is reached', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    const items = Array.from({ length: SEARCH_PAGE_SIZE }, (_, i) => buildItem({ documentId: `service-${i}-en` }));
    mockSelectors({
      isLoaded: true, items, hasMore: true, searchAfter: [123],
    });
    render(<SearchPage />);
    expect(screen.getByText('pages:searchPage.showMore')).toBeInTheDocument();
  });

  it('does not show the "show more" button when hasMore is false', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    const items = Array.from({ length: SEARCH_PAGE_SIZE }, (_, i) => buildItem({ documentId: `service-${i}-en` }));
    mockSelectors({
      isLoaded: true, items, hasMore: false, searchAfter: [123],
    });
    render(<SearchPage />);
    expect(screen.queryByText('pages:searchPage.showMore')).not.toBeInTheDocument();
  });

  it('does not show the "show more" button when fewer than SEARCH_PAGE_SIZE items are loaded', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({
      isLoaded: true, items: [buildItem()], hasMore: true, searchAfter: [123],
    });
    render(<SearchPage />);
    expect(screen.queryByText('pages:searchPage.showMore')).not.toBeInTheDocument();
  });

  it('dispatches searchPageLoadMoreRequest with searchAfter when "show more" is clicked', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    const items = Array.from({ length: SEARCH_PAGE_SIZE }, (_, i) => buildItem({ documentId: `service-${i}-en` }));
    mockSelectors({
      isLoaded: true, items, hasMore: true, searchAfter: [123],
    });
    render(<SearchPage />);
    fireEvent.click(screen.getByText('pages:searchPage.showMore'));
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cmsContent/searchPageLoadMoreRequest',
        payload: expect.objectContaining({ query: 'license', searchAfter: [123] }),
      }),
    );
  });

  it('calls setSearchParams with the new query when SearchInput submits', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), setSearchParams] as const);
    mockSelectors();
    render(<SearchPage />);
    fireEvent.click(screen.getByText('submit-search'));
    const [calledParams] = setSearchParams.mock.calls[0];
    expect((calledParams as URLSearchParams).get('q')).toBe('business license');
  });

  it('calls setSearchParams with the new type when a filter type change is triggered', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license'), setSearchParams,
    ] as const);
    mockSelectors({ isLoaded: true, items: [buildItem()] });
    render(<SearchPage />);
    fireEvent.click(screen.getByText('change-type'));
    const [calledParams] = setSearchParams.mock.calls[0];
    expect((calledParams as URLSearchParams).get('type')).toBe('service');
  });

  it('calls setSearchParams with the new category when a filter category change is triggered', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license'), setSearchParams,
    ] as const);
    mockSelectors({ isLoaded: true, items: [buildItem()] });
    render(<SearchPage />);
    fireEvent.click(screen.getByText('change-category'));
    const [calledParams] = setSearchParams.mock.calls[0];
    expect((calledParams as URLSearchParams).get('category')).toBe('Health');
  });

  it('calls setSearchParams with the new published value when a filter published change is triggered', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license'), setSearchParams,
    ] as const);
    mockSelectors({ isLoaded: true, items: [buildItem()] });
    render(<SearchPage />);
    fireEvent.click(screen.getByText('change-published'));
    const [calledParams] = setSearchParams.mock.calls[0];
    expect((calledParams as URLSearchParams).get('published')).toBe('week');
  });

  it('clears type, category and published params when resetting filters', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license&type=service&category=Health&published=week'),
      setSearchParams,
    ] as const);
    mockSelectors({ isLoaded: true, items: [] });
    render(<SearchPage />);
    fireEvent.click(screen.getByText('reset-filters'));
    const [calledParams] = setSearchParams.mock.calls[0];
    const params = calledParams as URLSearchParams;
    expect(params.get('type')).toBeNull();
    expect(params.get('category')).toBeNull();
    expect(params.get('published')).toBeNull();
    expect(params.get('q')).toBe('license');
  });

  it('renders the scoped PublicError in the results area when the search request fails critically', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ searchError: { type: 'CRITICAL' } });
    render(<SearchPage />);
    // The error is scoped inside the page; it is not raised to PublicLayout (whole-screen error).
    expect(screen.getByTestId('public-error')).toBeInTheDocument();
    expect(screen.getByTestId('public-layout')).toHaveAttribute('data-error', 'false');
    // Surrounding chrome stays usable.
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
    expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
  });

  it('hides results and filter bar but keeps the sidebar banner when the search request fails critically', () => {
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license&type=service'), vi.fn(),
    ] as const);
    mockSelectors({ searchError: { type: 'CRITICAL' }, items: [buildItem()] });
    render(<SearchPage />);
    expect(screen.queryByTestId('search-result-item')).not.toBeInTheDocument();
    expect(screen.queryByTestId('filter-bar')).not.toBeInTheDocument();
    expect(screen.queryByTestId('search-empty-state')).not.toBeInTheDocument();
    // The sidebar ServiceBanner stays visible alongside the scoped error on desktop.
    expect(screen.getByTestId('service-banner')).toBeInTheDocument();
  });

  it('keeps the ServiceBanner visible on mobile when the search request fails critically', () => {
    useMediaQueryMock.mockReturnValue(true);
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ searchError: { type: 'CRITICAL' } });
    render(<SearchPage />);
    expect(screen.getByTestId('public-error')).toBeInTheDocument();
    // On mobile the sidebar column is not rendered, so the inline banner must appear under the error.
    expect(screen.getByTestId('service-banner')).toBeInTheDocument();
  });

  it('does not show the scoped PublicError for a non-critical search error', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('q=license'), vi.fn()] as const);
    mockSelectors({ searchError: { type: 'VALIDATION' }, isLoaded: true, items: [] });
    render(<SearchPage />);
    expect(screen.queryByTestId('public-error')).not.toBeInTheDocument();
    expect(screen.getByTestId('search-empty-state')).toBeInTheDocument();
  });

  it('clears all search params when the locale changes', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('q=license&type=service'), setSearchParams,
    ] as const);
    mockSelectors({ isLoaded: true, items: [buildItem()] });
    mockSelectors({ isLoaded: true, items: [buildItem()] });
    const { rerender } = render(<SearchPage />);
    dispatchMock.mockClear();

    currentLanguage = 'az';
    rerender(<SearchPage />);

    const [calledParams] = setSearchParams.mock.calls[0];
    expect(Array.from((calledParams as URLSearchParams).keys())).toHaveLength(0);
    // The page falls back to the initial state instead of re-querying in the new language.
    expect(dispatchMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/searchPageRequest' }),
    );
  });

  it('falls back to the initial empty state when a critical error is followed by a cleared query', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), vi.fn()] as const);
    mockSelectors({ searchError: { type: 'CRITICAL' } });
    render(<SearchPage />);
    expect(screen.queryByTestId('public-error')).not.toBeInTheDocument();
    expect(screen.getByTestId('search-empty-state')).toHaveAttribute('data-initial', 'true');
  });

  it('passes the loading state to PublicLayout', () => {
    mockSelectors({ isLoading: true });
    render(<SearchPage />);
    expect(screen.getByTestId('public-layout')).toHaveAttribute('data-loading', 'true');
  });

  it('renders breadcrumbs and the page title', () => {
    mockSelectors();
    render(<SearchPage />);
    expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
    expect(screen.getByText('pages:searchPage.title')).toBeInTheDocument();
  });
});
