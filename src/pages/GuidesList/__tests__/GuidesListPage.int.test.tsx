import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { useSelector, useDispatch } from 'react-redux';
import GuidesListPage from '../GuidesListPage';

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

vi.mock('components/GuideCard', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ title, ...props }: { title: string; [k: string]: unknown }) => (
      ReactModule.createElement('div', { 'data-xpath': 'guide-card', 'data-title': title, ...props }, title)
    ),
  };
});

vi.mock('components/FeaturedGuideCard', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ guide }: { guide: { documentId: string; title: string } }) => (
      ReactModule.createElement(
        'div',
        { 'data-xpath': 'featured-guide-card', 'data-id': guide.documentId },
        guide.title,
      )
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

vi.mock('components/TabNav', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ tabs, activeTab, onTabChange }: {
      tabs: { key: string; label: string }[];
      activeTab: string;
      onTabChange: (key: string) => void;
    }) => ReactModule.createElement(
      'nav',
      { 'data-xpath': 'tab-nav', 'data-active': activeTab },
      tabs.map(({ key, label }) => ReactModule.createElement(
        'button',
        { key, type: 'button', onClick: () => onTabChange(key) },
        label,
      )),
    ),
  };
});

vi.mock('store/cmsContent', async () => {
  const paginatedActionCreator = (payload: unknown) => ({
    type: 'cmsContent/getGuidesPaginatedRequest',
    payload,
  });
  paginatedActionCreator.type = 'cmsContent/getGuidesPaginatedRequest';

  const globalSettingsActionCreator = () => ({
    type: 'cmsContent/getGlobalContentSettingsRequest',
  });
  globalSettingsActionCreator.type = 'cmsContent/getGlobalContentSettingsRequest';

  return {
    getGuidesPaginatedRequest: paginatedActionCreator,
    getGlobalContentSettingsRequest: globalSettingsActionCreator,
    selectGuides: vi.fn(),
    selectFeaturedGuide: vi.fn(),
    selectGuidesPagination: vi.fn(),
    selectGuidesPaginatedIsLoading: vi.fn(),
    selectGuidesPaginatedIsLoaded: vi.fn(),
  };
});

vi.mock('constants/routes', () => ({
  APP_URL_PREFIX: '',
  ROUTES: {
    HOME: '/',
    GUIDES_LIST: '/guides',
    GUIDE_DESCRIPTION: '/guides/:guideId',
  },
}));

const useDispatchMock = vi.mocked(useDispatch);
const useSelectorMock = vi.mocked(useSelector);

const buildGuide = (id: number, options?: { videoUrl?: string | null }) => ({
  id,
  documentId: `guide-doc-${id}`,
  title: `Guide ${id}`,
  description: `Description ${id}`,
  content: 'content',
  timeToRead: id * 2,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  publishedAt: '2024-01-01T00:00:00.000Z',
  locale: 'en',
  categories: [],
  videoUrl: options?.videoUrl ?? null,
});

describe('GuidesListPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), vi.fn()] as const);
    useDispatchMock.mockReturnValue(dispatchMock);
    // selectorAsyncActionCriticalErrors is the first useSelector call in GuidesListPage;
    // seed null so subsequent mockReturnValueOnce chains align with the remaining selectors.
    useSelectorMock.mockReturnValueOnce(null);
  });

  it('dispatches getGuidesPaginatedRequest on mount', () => {
    useSelectorMock.mockReturnValue([]);
    render(<GuidesListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getGuidesPaginatedRequest' }),
    );
  });

  it('dispatches getGlobalContentSettingsRequest on mount', () => {
    useSelectorMock.mockReturnValue([]);
    render(<GuidesListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getGlobalContentSettingsRequest' }),
    );
  });

  it('renders page title', () => {
    useSelectorMock.mockReturnValue([]);
    render(<GuidesListPage />);
    expect(screen.getByText('pages:guidesListPage.title')).toBeInTheDocument();
  });

  it('renders tab buttons', () => {
    useSelectorMock.mockReturnValue([]);
    render(<GuidesListPage />);
    expect(screen.getByText('pages:guidesListPage.tabs.all')).toBeInTheDocument();
    expect(screen.getByText('pages:guidesListPage.tabs.video')).toBeInTheDocument();
    expect(screen.getByText('pages:guidesListPage.tabs.articles')).toBeInTheDocument();
  });

  it('shows empty state message when no guides and loaded', () => {
    useSelectorMock
      .mockReturnValueOnce([]) // selectGuides
      .mockReturnValueOnce(null) // selectFeaturedGuide
      .mockReturnValueOnce(null) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    expect(screen.getByText('emptyState.guides.title')).toBeInTheDocument();
  });

  it('does not show empty state when not yet loaded', () => {
    useSelectorMock
      .mockReturnValueOnce([]) // selectGuides
      .mockReturnValueOnce(null) // selectFeaturedGuide
      .mockReturnValueOnce(null) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    expect(screen.queryByText('emptyState.guides.title')).not.toBeInTheDocument();
  });

  it('renders FeaturedGuideCard when featuredGuide is present on page 1', () => {
    const guides = [buildGuide(1), buildGuide(2)];
    useSelectorMock
      .mockReturnValueOnce(guides) // selectGuides
      .mockReturnValueOnce(buildGuide(1)) // selectFeaturedGuide
      .mockReturnValueOnce({
        page: 1, pageSize: 6, pageCount: 1, total: 2,
      }) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    expect(screen.getByTestId('featured-guide-card')).toBeInTheDocument();
    expect(screen.getByTestId('featured-guide-card')).toHaveAttribute('data-id', 'guide-doc-1');
  });

  it('renders GuideCards excluding the featured guide', () => {
    const guides = [buildGuide(1), buildGuide(2), buildGuide(3)];
    useSelectorMock
      .mockReturnValueOnce(guides) // selectGuides
      .mockReturnValueOnce(buildGuide(1)) // selectFeaturedGuide
      .mockReturnValueOnce({
        page: 1, pageSize: 6, pageCount: 1, total: 3,
      }) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    const cards = screen.getAllByTestId('guide-card');
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveAttribute('data-title', 'Guide 2');
    expect(cards[1]).toHaveAttribute('data-title', 'Guide 3');
  });

  it('renders all guides on page 2 (no featured card)', () => {
    mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('page=2'), vi.fn()] as const);
    const guides = [buildGuide(4), buildGuide(5)];
    useSelectorMock
      .mockReturnValueOnce(guides) // selectGuides
      .mockReturnValueOnce(buildGuide(1)) // selectFeaturedGuide (ignored on page 2)
      .mockReturnValueOnce({
        page: 2, pageSize: 6, pageCount: 2, total: 12,
      }) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    expect(screen.queryByTestId('featured-guide-card')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('guide-card')).toHaveLength(2);
  });

  it('renders Pagination when pageCount > 1', () => {
    const guides = [buildGuide(1)];
    useSelectorMock
      .mockReturnValueOnce(guides) // selectGuides
      .mockReturnValueOnce(null) // selectFeaturedGuide
      .mockReturnValueOnce({
        page: 1, pageSize: 6, pageCount: 3, total: 18,
      }) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
    expect(screen.getByTestId('pagination')).toHaveAttribute('data-page-count', '3');
  });

  it('does not render Pagination when pageCount is 1', () => {
    const guides = [buildGuide(1)];
    useSelectorMock
      .mockReturnValueOnce(guides) // selectGuides
      .mockReturnValueOnce(null) // selectFeaturedGuide
      .mockReturnValueOnce({
        page: 1, pageSize: 6, pageCount: 1, total: 3,
      }) // selectGuidesPagination
      .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
      .mockReturnValueOnce(true); // selectGuidesPaginatedIsLoaded
    render(<GuidesListPage />);
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  it('dispatches with correct tab from search params', () => {
    mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=video'), vi.fn()] as const);
    useSelectorMock.mockReturnValue([]);
    render(<GuidesListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cmsContent/getGuidesPaginatedRequest',
        payload: expect.objectContaining({ filter: 'video' }),
      }),
    );
  });

  it('calls setSearchParams when a tab is clicked', () => {
    const setSearchParams = vi.fn();
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), setSearchParams] as const);
    useSelectorMock.mockReturnValue([]);
    render(<GuidesListPage />);
    fireEvent.click(screen.getByText('pages:guidesListPage.tabs.video'));
    expect(setSearchParams).toHaveBeenCalledWith({ page: '1', tab: 'video' });
  });

  describe('pageSize calculation', () => {
    it('always dispatches with pageSize=6 (DEFAULT_PAGE_SIZE) regardless of featuredGuide', () => {
      const featuredGuide = buildGuide(1);
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(featuredGuide) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.objectContaining({ pageSize: 6 }),
        }),
      );
    });

    it('dispatches with pageSize=6 when no featuredGuide on page 1', () => {
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(null) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.objectContaining({ pageSize: 6 }),
        }),
      );
    });

    it('dispatches with pageSize=6 on page 2 even when featuredGuide exists', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('page=2'), vi.fn()] as const);
      const featuredGuide = buildGuide(1);
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(featuredGuide) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.objectContaining({ pageSize: 6, page: 2 }),
        }),
      );
    });
  });

  describe('tab-aware featured guide visibility (shouldShowFeaturedGuide)', () => {
    it('shows featured video guide on "video" tab', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=video'), vi.fn()] as const);
      const videoGuide = buildGuide(1, { videoUrl: 'https://example.com/video.mp4' });
      const guides = [videoGuide, buildGuide(2, { videoUrl: 'https://example.com/video2.mp4' })];
      useSelectorMock
        .mockReturnValueOnce(guides) // selectGuides
        .mockReturnValueOnce(videoGuide) // selectFeaturedGuide (video)
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 1, total: 2,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);
      expect(screen.getByTestId('featured-guide-card')).toBeInTheDocument();
    });

    it('hides featured article guide on "video" tab', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=video'), vi.fn()] as const);
      const articleGuide = buildGuide(1, { videoUrl: null }); // article, not video
      const guides = [buildGuide(2, { videoUrl: 'https://example.com/video.mp4' })];
      useSelectorMock
        .mockReturnValueOnce(guides) // selectGuides
        .mockReturnValueOnce(articleGuide) // selectFeaturedGuide (article)
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 1, total: 1,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);
      expect(screen.queryByTestId('featured-guide-card')).not.toBeInTheDocument();
    });

    it('shows featured article guide on "articles" tab', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=articles'), vi.fn()] as const);
      const articleGuide = buildGuide(1, { videoUrl: null });
      const guides = [articleGuide, buildGuide(2, { videoUrl: null })];
      useSelectorMock
        .mockReturnValueOnce(guides) // selectGuides
        .mockReturnValueOnce(articleGuide) // selectFeaturedGuide (article)
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 1, total: 2,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);
      expect(screen.getByTestId('featured-guide-card')).toBeInTheDocument();
    });

    it('hides featured video guide on "articles" tab', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=articles'), vi.fn()] as const);
      const videoGuide = buildGuide(1, { videoUrl: 'https://example.com/video.mp4' });
      const guides = [buildGuide(2, { videoUrl: null })];
      useSelectorMock
        .mockReturnValueOnce(guides) // selectGuides
        .mockReturnValueOnce(videoGuide) // selectFeaturedGuide (video)
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 1, total: 1,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);
      expect(screen.queryByTestId('featured-guide-card')).not.toBeInTheDocument();
    });

    it('shows any featured guide on "all" tab', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=all'), vi.fn()] as const);
      const videoGuide = buildGuide(1, { videoUrl: 'https://example.com/video.mp4' });
      const guides = [videoGuide, buildGuide(2)];
      useSelectorMock
        .mockReturnValueOnce(guides)
        .mockReturnValueOnce(videoGuide)
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 1, total: 2,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);
      expect(screen.getByTestId('featured-guide-card')).toBeInTheDocument();
    });

    it('dispatches pageSize=6 on video tab with video featured guide', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=video'), vi.fn()] as const);
      const videoGuide = buildGuide(1, { videoUrl: 'https://example.com/video.mp4' });
      useSelectorMock
        .mockReturnValueOnce([])
        .mockReturnValueOnce(videoGuide)
        .mockReturnValueOnce(null)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false);
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.objectContaining({ pageSize: 6, filter: 'video' }),
        }),
      );
    });

    it('dispatches pageSize=6 on video tab with article featured guide', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=video'), vi.fn()] as const);
      const articleGuide = buildGuide(1, { videoUrl: null });
      useSelectorMock
        .mockReturnValueOnce([])
        .mockReturnValueOnce(articleGuide)
        .mockReturnValueOnce(null)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false);
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.objectContaining({ pageSize: 6, filter: 'video' }),
        }),
      );
    });
  });

  describe('excludeDocumentId in dispatch', () => {
    it('dispatches with excludeDocumentId when featuredGuide is visible on current tab', () => {
      const featuredGuide = buildGuide(1);
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(featuredGuide) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.objectContaining({ excludeDocumentId: 'guide-doc-1' }),
        }),
      );
    });

    it('dispatches without excludeDocumentId when no featuredGuide', () => {
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(null) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.not.objectContaining({ excludeDocumentId: expect.anything() }),
        }),
      );
    });

    it('dispatches without excludeDocumentId when featured guide is not '
      + 'visible on current tab (article guide on video tab)', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=video'), vi.fn()] as const);
      const articleGuide = buildGuide(1, { videoUrl: null }); // article guide, not visible on video tab
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(articleGuide) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.not.objectContaining({ excludeDocumentId: expect.anything() }),
        }),
      );
    });

    it('dispatches without excludeDocumentId when featured video guide is not visible on articles tab', () => {
      mockUseSearchParams.mockReturnValueOnce([new URLSearchParams('tab=articles'), vi.fn()] as const);
      const videoGuide = buildGuide(1, { videoUrl: 'https://example.com/video.mp4' });
      useSelectorMock
        .mockReturnValueOnce([]) // selectGuides
        .mockReturnValueOnce(videoGuide) // selectFeaturedGuide
        .mockReturnValueOnce(null) // selectGuidesPagination
        .mockReturnValueOnce(false) // selectGuidesPaginatedIsLoading
        .mockReturnValueOnce(false); // selectGuidesPaginatedIsLoaded
      render(<GuidesListPage />);
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'cmsContent/getGuidesPaginatedRequest',
          payload: expect.not.objectContaining({ excludeDocumentId: expect.anything() }),
        }),
      );
    });
  });

  describe('regularGuides filtering (excludeDocumentId removes need for slicing)', () => {
    it('shows all returned guides (filtered by excludeDocumentId from backend) when featured guide is shown', () => {
      const featuredGuide = buildGuide(1);
      // Backend returns 6 items (already excluded featured via excludeDocumentId)
      const guides = [
        buildGuide(2), buildGuide(3), buildGuide(4),
        buildGuide(5), buildGuide(6), buildGuide(7),
      ];
      useSelectorMock
        .mockReturnValueOnce(guides) // selectGuides - 6 guides returned (featured excluded by backend)
        .mockReturnValueOnce(featuredGuide) // selectFeaturedGuide
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 2, total: 13,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);

      expect(screen.getByTestId('featured-guide-card')).toBeInTheDocument();
      const cards = screen.getAllByTestId('guide-card');
      expect(cards).toHaveLength(6);
      expect(cards[0]).toHaveAttribute('data-title', 'Guide 2');
      expect(cards[5]).toHaveAttribute('data-title', 'Guide 7');
    });

    it('does not slice guides when no featured guide (shows all returned guides)', () => {
      const guides = [buildGuide(1), buildGuide(2), buildGuide(3)];
      useSelectorMock
        .mockReturnValueOnce(guides)
        .mockReturnValueOnce(null) // no featured guide
        .mockReturnValueOnce({
          page: 1, pageSize: 6, pageCount: 1, total: 3,
        })
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      render(<GuidesListPage />);

      expect(screen.queryByTestId('featured-guide-card')).not.toBeInTheDocument();
      expect(screen.getAllByTestId('guide-card')).toHaveLength(3);
    });
  });
});
