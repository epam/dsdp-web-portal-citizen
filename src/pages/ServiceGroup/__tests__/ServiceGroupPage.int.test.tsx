import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { render, screen } from '#shared/utils/testUtils';
import {
  getGroupServicesRequest,
  getServiceCatalogRequest,
  getGlobalContentSettingsRequest,
  getBusinessEventsRequest,
  getGroupServicesClean,
} from 'store/cmsContent';
import ServiceGroupPage from '../ServiceGroupPage';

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
    useParams: vi.fn(),
    Navigate: ({ to }: any) => <div data-xpath="navigate" data-to={to} />,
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

vi.mock('components/ServiceItemCard', () => ({
  default: ({ service }: any) => <div data-xpath="service-item-card">{service.title}</div>,
}));

vi.mock('components/EmptyState', () => ({
  default: () => <div data-xpath="empty-state" />,
}));

describe('ServiceGroupPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
  });

  const setupSelectors = (overrides: Record<number, any> = {}) => {
    const defaults = [
      null, // selectGlobalContentSettings
      null, // selectServiceCatalog
      false, // selectServiceCatalogIsLoading
      [], // selectGroupServices
      false, // selectGroupServicesIsLoading
      false, // selectGroupServicesIsLoaded
      null, // selectorAsyncActionCriticalErrors
      null, // selectBusinessEventByDocumentId
      false, // selectBusinessEventsIsLoading
      null, // selectServiceCategoryByDocumentId
      false, // selectServiceCategoriesIsLoading
      null, // selectServiceProviderByDocumentId
      false, // selectServiceProvidersIsLoading
    ];
    let callCount = 0;
    (useSelector as any).mockImplementation(() => {
      const value = overrides[callCount] ?? defaults[callCount] ?? null;
      callCount += 1;
      return value;
    });
  };

  it('redirects to service catalog when groupType is invalid', () => {
    (useParams as any).mockReturnValue({ groupType: 'invalid', groupId: 'g1' });
    setupSelectors();
    render(<ServiceGroupPage />);
    expect(screen.getByTestId('navigate')).toBeInTheDocument();
  });

  it('dispatches getServiceCatalogRequest on mount with valid groupType', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors();
    render(<ServiceGroupPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getServiceCatalogRequest());
  });

  it('dispatches getGlobalContentSettingsRequest on mount', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors();
    render(<ServiceGroupPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getGlobalContentSettingsRequest());
  });

  it('dispatches getBusinessEventsRequest when groupType is business-event', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors();
    render(<ServiceGroupPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getBusinessEventsRequest());
  });

  it('dispatches getGroupServicesRequest with correct filter on mount', () => {
    (useParams as any).mockReturnValue({ groupType: 'category', groupId: 'cat1' });
    setupSelectors();
    render(<ServiceGroupPage />);
    expect(dispatchMock).toHaveBeenCalledWith(
      getGroupServicesRequest({
        page: 1,
        pageSize: 100,
        filterBy: { field: 'categories', documentId: 'cat1' },
      }),
    );
  });

  it('renders service item cards for group services', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors({
      3: [
        {
          id: 1,
          documentId: 'svc1',
          title: 'Service Alpha',
          description: '',
          icon: null,
          categories: [],
          whoCanUse: null,
          roles: null,
        },
      ],
      5: true,
    });
    render(<ServiceGroupPage />);
    expect(screen.getByTestId('service-item-card')).toBeInTheDocument();
    expect(screen.getByText('Service Alpha')).toBeInTheDocument();
  });

  it('shows the empty state when the group has no services', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors({ 5: true });
    render(<ServiceGroupPage />);
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  it('dispatches getGroupServicesClean on unmount', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors();
    const { unmount } = render(<ServiceGroupPage />);
    unmount();
    expect(dispatchMock).toHaveBeenCalledWith(getGroupServicesClean());
  });

  it('shows skeleton cards while the services are loading', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors({ 4: true, 5: false });
    render(<ServiceGroupPage />);
    expect(screen.getByTestId('catalog-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('service-item-card')).not.toBeInTheDocument();
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
  });

  it('replaces the skeleton with the empty state once nothing was found', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors({ 4: false, 5: true });
    render(<ServiceGroupPage />);
    expect(screen.queryByTestId('catalog-skeleton')).not.toBeInTheDocument();
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  it('shows neither a skeleton nor the empty state when the request failed', () => {
    (useParams as any).mockReturnValue({ groupType: 'business-event', groupId: 'evt1' });
    setupSelectors({ 4: false, 5: false });
    render(<ServiceGroupPage />);
    expect(screen.queryByTestId('catalog-skeleton')).not.toBeInTheDocument();
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
  });
});
