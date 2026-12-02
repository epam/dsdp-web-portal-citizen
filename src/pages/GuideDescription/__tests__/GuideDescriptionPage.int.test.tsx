import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentGuide, selectCurrentGuideLoading } from 'store/cmsContent';
import GuideDescriptionPage from '../GuideDescriptionPage';

vi.mock('react-redux', async (importOriginal) => {
  const redux = await importOriginal<typeof import('react-redux')>();
  return { ...redux, useSelector: vi.fn(), useDispatch: vi.fn() };
});

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useParams: () => ({ guideId: 'guide-doc-1' }),
    useNavigate: () => vi.fn(),
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => (opts?.count !== undefined ? `${key}:${opts.count}` : key),
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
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

vi.mock('components/Markdown', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children }: { children: string }) => (
      ReactModule.createElement('div', { 'data-xpath': 'markdown' }, children)
    ),
  };
});

vi.mock('store/cmsContent', async () => {
  const getByIdActionCreator = (payload: unknown) => ({
    type: 'cmsContent/getGuideByIdRequest',
    payload,
  });
  getByIdActionCreator.type = 'cmsContent/getGuideByIdRequest';

  return {
    getGuideByIdRequest: getByIdActionCreator,
    selectCurrentGuide: vi.fn(),
    selectCurrentGuideLoading: vi.fn(),
  };
});

vi.mock('components/TagsContainer', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ categories }: { categories: Array<{ id: number; name: string }> }) => ReactModule.createElement(
      'div',
      { 'data-testid': 'tags-container' },
      categories.map((cat) => ReactModule.createElement('span', { key: cat.id }, cat.name)),
    ),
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

const buildGuide = (overrides = {}) => ({
  id: 1,
  documentId: 'guide-doc-1',
  title: 'Complete Guide Title',
  description: 'Guide overview text',
  timeToRead: 10,
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-02-20T00:00:00.000Z',
  publishedAt: '2024-01-15T00:00:00.000Z',
  locale: 'en',
  picture: null,
  categories: [
    { id: 1, documentId: 'cat-1', name: 'Business' },
  ],
  aboutTitle: 'About Section',
  aboutContent: '## About content',
  accordionSectionTitle: 'Business Structures',
  accordionItems: [
    { id: 201, title: 'LLC', content: 'LLC description' },
    { id: 202, title: 'Corporation', content: 'Corporation description' },
  ],
  recommendationSectionTitle: 'Not Sure Section',
  recommendations: [
    {
      id: 301,
      title: 'Option A',
      description: 'Option A desc',
      image: null,
      link: '/learn',
    },
  ],
  howToChoose: { title: 'How To Choose', description: '## How to choose' },
  filingObligations: { title: 'Filing Obligations', description: '## Filing obligations' },
  feedback: { id: 60, title: 'Feedback Title', email: 'feedback@example.com' },
  cta: {
    id: 70,
    title: 'Take Next Step',
    description: 'Next step description',
    buttonLabel: 'Start Now',
    service: null,
  },
  ...overrides,
});

describe('GuideDescriptionPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDispatchMock.mockReturnValue(dispatchMock);
  });

  it('dispatches getGuideByIdRequest on mount', () => {
    useSelectorMock
      .mockReturnValueOnce(null) // selectorAsyncActionCriticalErrors
      .mockReturnValueOnce(false) // selectCurrentGuideLoading
      .mockReturnValueOnce(null); // selectCurrentGuide
    render(<GuideDescriptionPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cmsContent/getGuideByIdRequest', payload: 'guide-doc-1' }),
    );
  });

  it('renders nothing when guide is null', () => {
    useSelectorMock
      .mockReturnValueOnce(null) // selectorAsyncActionCriticalErrors
      .mockReturnValueOnce(false) // selectCurrentGuideLoading
      .mockReturnValueOnce(null); // selectCurrentGuide
    render(<GuideDescriptionPage />);
    expect(screen.queryByText('Complete Guide Title')).not.toBeInTheDocument();
  });

  it('renders guide title when guide is loaded', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getByText('Complete Guide Title')).toBeInTheDocument();
  });

  it('renders about section title', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    // "About Section" appears in both the content h4 and the sidebar TOC
    expect(screen.getAllByText('About Section').length).toBeGreaterThanOrEqual(1);
  });

  it('renders business structures section with accordion items', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getAllByText('Business Structures').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('LLC')).toBeInTheDocument();
    expect(screen.getByText('Corporation')).toBeInTheDocument();
  });

  it('renders not sure section with items', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getAllByText('Not Sure Section').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Option A')).toBeInTheDocument();
  });

  it('renders howToChoose section', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getAllByText('How To Choose').length).toBeGreaterThanOrEqual(2);
  });

  it('renders filingObligations section', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getAllByText('Filing Obligations').length).toBeGreaterThanOrEqual(2);
  });

  it('renders feedback section with title and email', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getByText('Feedback Title')).toBeInTheDocument();
    expect(screen.getByText('feedback@example.com')).toBeInTheDocument();
  });

  it('renders sidebar with TOC items and take-next-step', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return buildGuide();
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getByText('Take Next Step')).toBeInTheDocument();
    // About Section appears in both main content and sidebar TOC
    expect(screen.getAllByText('About Section').length).toBeGreaterThanOrEqual(2);
  });

  it('does not render sidebar when no sections and no takeNextStep', () => {
    const minimalGuide = buildGuide({
      aboutTitle: undefined,
      aboutContent: undefined,
      accordionSectionTitle: undefined,
      accordionItems: undefined,
      recommendationSectionTitle: undefined,
      recommendations: undefined,
      howToChoose: undefined,
      filingObligations: undefined,
      feedback: undefined,
      cta: undefined,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    useSelectorMock.mockImplementation((fn: any) => {
      if (fn === selectCurrentGuideLoading) return false;
      if (fn === selectCurrentGuide) return minimalGuide;
      return undefined;
    });
    render(<GuideDescriptionPage />);
    expect(screen.getByText('Complete Guide Title')).toBeInTheDocument();
    expect(screen.queryByText('pages:guideDescriptionPage.tableOfContents')).not.toBeInTheDocument();
  });

  it('does not render businessStructures section when items array is empty', () => {
    const guide = buildGuide({ accordionItems: [] });
    useSelectorMock
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(guide);
    render(<GuideDescriptionPage />);
    expect(screen.queryByText('LLC')).not.toBeInTheDocument();
    expect(screen.queryByText('Business Structures')).not.toBeInTheDocument();
  });

  it('does not render notSureSection when items array is empty', () => {
    const guide = buildGuide({ recommendations: [] });
    useSelectorMock
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(guide);
    render(<GuideDescriptionPage />);
    expect(screen.queryByText('Option A')).not.toBeInTheDocument();
    expect(screen.queryByText('Not Sure Section')).not.toBeInTheDocument();
  });
});
