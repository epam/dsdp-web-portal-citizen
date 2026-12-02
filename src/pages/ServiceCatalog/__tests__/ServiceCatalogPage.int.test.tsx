import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { getServiceCatalogRequest, getBusinessEventsRequest } from 'store/cmsContent';
import ServiceCatalogPage from '../ServiceCatalogPage';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
  };
});

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useSearchParams: vi.fn(),
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string) => k,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ login: vi.fn() }),
}));

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: any) => <div data-xpath="public-layout">{children}</div>,
}));

vi.mock('components/EntityBreadcrumbs', () => ({
  default: () => <div data-xpath="breadcrumbs" />,
}));

vi.mock('components/ServiceCatalogTabs', () => ({
  default: ({ tabs, onTabChange }: any) => (
    <div data-xpath="service-catalog-tabs">
      {tabs.map((tab: any) => (
        <button key={tab.id} type="button" onClick={() => onTabChange(tab.type)}>
          {tab.label}
        </button>
      ))}
    </div>
  ),
}));

vi.mock('components/BusinessEventCard', () => ({
  default: ({ event }: any) => <div data-xpath="business-event-card">{event.name}</div>,
}));

vi.mock('components/ServiceCategoryCard', () => ({
  default: ({ category }: any) => <div data-xpath="service-category-card">{category.name}</div>,
}));

vi.mock('components/ServiceProviderCard', () => ({
  default: ({ provider }: any) => <div data-xpath="service-provider-card">{provider.name}</div>,
}));

const mockSearchParams = new URLSearchParams();
const setSearchParams = vi.fn();

const baseSelectors = {
  serviceCatalog: {
    id: 1,
    documentId: 'sc1',
    title: 'Service Catalog',
    tabs: [
      { id: 1, label: 'Events', type: 'business-event' },
      { id: 2, label: 'Categories', type: 'category' },
    ],
    seeEventServicesCaption: null,
    availableServicesCaption: null,
  },
  isCatalogLoading: false,
  businessEvents: [
    {
      id: 1,
      documentId: 'evt1',
      name: 'Event One',
      description: null,
      logo: null,
      bulletPoints: [],
      services: [{ id: 1 }],
    },
  ],
  isEventsLoading: false,
  isEventsLoaded: true,
  serviceCategories: [],
  isCategoriesLoading: false,
  isCategoriesLoaded: true,
  serviceProviders: [],
  isProvidersLoading: false,
  isProvidersLoaded: true,
  globalContentSettings: null,
};

describe('ServiceCatalogPage', () => {
  const dispatchMock = vi.fn();

  const noServicesEvents = [{ ...baseSelectors.businessEvents[0], services: [] }];

  // Selectors are answered in the order the page calls them.
  const mockSelectors = (overrides: Partial<typeof baseSelectors> = {}) => {
    const values = { ...baseSelectors, ...overrides };
    const selectorValues = [
      values.serviceCatalog,
      values.isCatalogLoading,
      values.businessEvents,
      values.isEventsLoading,
      values.isEventsLoaded,
      values.serviceCategories,
      values.isCategoriesLoading,
      values.isCategoriesLoaded,
      values.serviceProviders,
      values.isProvidersLoading,
      values.isProvidersLoaded,
      values.globalContentSettings,
      null, // selectorAsyncActionCriticalErrors
    ];
    let callCount = 0;
    (useSelector as any).mockImplementation(() => {
      const value = selectorValues[callCount] ?? null;
      callCount += 1;
      return value;
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useNavigate as any).mockReturnValue(vi.fn());
    (useSearchParams as any).mockReturnValue([mockSearchParams, setSearchParams]);
    mockSelectors();
  });

  it('dispatches getServiceCatalogRequest on mount', () => {
    render(<ServiceCatalogPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getServiceCatalogRequest());
  });

  it('dispatches getBusinessEventsRequest when active tab is business-event', () => {
    render(<ServiceCatalogPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getBusinessEventsRequest());
  });

  it('renders catalog title from store', () => {
    render(<ServiceCatalogPage />);
    expect(screen.getByText('Service Catalog')).toBeInTheDocument();
  });

  it('renders tabs component when tabs are available', () => {
    render(<ServiceCatalogPage />);
    expect(screen.getByTestId('service-catalog-tabs')).toBeInTheDocument();
  });

  it('renders business event cards on business-event tab', () => {
    render(<ServiceCatalogPage />);
    expect(screen.getByTestId('business-event-card')).toBeInTheDocument();
    expect(screen.getByText('Event One')).toBeInTheDocument();
  });

  it('hides business events without services and shows the empty state', () => {
    mockSelectors({ businessEvents: noServicesEvents });

    render(<ServiceCatalogPage />);

    expect(screen.queryByTestId('business-event-card')).not.toBeInTheDocument();
    expect(screen.getByText('emptyState.backButton')).toBeInTheDocument();
  });

  it('adds a history entry on tab change so Back returns to the previous tab', () => {
    render(<ServiceCatalogPage />);
    const [tab] = baseSelectors.serviceCatalog.tabs;

    fireEvent.click(screen.getByText(tab.label));

    expect(setSearchParams).toHaveBeenCalledWith({ tab: tab.type });
  });

  it('shows skeleton cards while the active tab is loading', () => {
    mockSelectors({ isEventsLoading: true });

    render(<ServiceCatalogPage />);

    expect(screen.getByTestId('catalog-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('business-event-card')).not.toBeInTheDocument();
  });

  it('does not show the empty state while the active tab is loading', () => {
    mockSelectors({ businessEvents: noServicesEvents, isEventsLoading: true, isEventsLoaded: false });

    render(<ServiceCatalogPage />);

    expect(screen.queryByText('emptyState.backButton')).not.toBeInTheDocument();
    expect(screen.getByTestId('catalog-skeleton')).toBeInTheDocument();
  });

  it('shows neither a skeleton nor the empty state when the first request failed', () => {
    mockSelectors({ businessEvents: [], isEventsLoaded: false });

    render(<ServiceCatalogPage />);

    expect(screen.queryByTestId('catalog-skeleton')).not.toBeInTheDocument();
    expect(screen.queryByText('emptyState.backButton')).not.toBeInTheDocument();
    expect(screen.queryByTestId('business-event-card')).not.toBeInTheDocument();
  });
});
