import React from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { portalRender, screen, act } from '#shared/utils/testUtils';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getDelegationRequest, getDelegationServicesRequest } from 'store/delegations';
import { Delegation, DelegationServiceAvailable } from 'api/delegations';

vi.mock('components/Delegations/components/EmployeeCard', () => ({
  default: ({ data }: any) => <div data-xpath="employee-card">{data.employeeFullName}</div>,
}));

vi.mock('../components/DelegationServiceControlPanel', () => ({
  default: ({ services }: any) => <div data-xpath="service-panel">{services.length} services</div>,
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, error }: any) => (
    <div data-xpath="standard-layout">
      {error && <div data-xpath="layout-error">{error.message}</div>}
      {children}
    </div>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useParams: () => ({ delegationId: 'delegation-123' }),
    useNavigate: () => vi.fn(),
  };
});

// import after mocks
import DelegationsSetAccessPage from '../DelegationsSetAccessPage';

const mockDelegation: Delegation = {
  id: 'delegation-123',
  employeePin: 'ABC1234',
  employeeFullName: 'John Doe',
  documentNumber: 'AA12345678',
  services: [],
  lastUpdatedByName: 'Admin',
  updatedAt: '2026-09-01T10:30:00Z',
  version: 1,
};

const mockServices: DelegationServiceAvailable[] = [
  {
    serviceId: 'svc-1',
    serviceName: 'Service 1',
    enabled: true,
    startDate: null,
    endDate: null,
  },
];

const baseDelegationsState = {
  delegations: null,
  delegationsPagination: null,
  foundEmployee: null,
  currentDelegation: null,
  delegationServices: null,
  errorBannerText: null,
  toggleServiceLoadingIds: [],
};

const buildBaseState = (delegationsOverride = {}) => getCommonReduxMockState({
  delegations: { ...baseDelegationsState, ...delegationsOverride },
});

describe('DelegationsSetAccessPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('dispatches getDelegationRequest and getDelegationServicesRequest on mount', async () => {
    const dispatchMock = vi.fn();
    const preloadedState = buildBaseState();

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, {
        preloadedState,
        dispatchMock,
        locationSettings: { pathname: '/delegations/set-access/delegation-123' },
      });
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: getDelegationRequest.type, payload: { delegationId: 'delegation-123' } }),
    );
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: getDelegationServicesRequest.type, payload: { delegationId: 'delegation-123' } }),
    );
  });

  it('does not render EmployeeCard or DelegationServiceControlPanel when currentDelegation is null', async () => {
    const preloadedState = buildBaseState({ currentDelegation: null });

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.queryByTestId('employee-card')).not.toBeInTheDocument();
    expect(screen.queryByTestId('service-panel')).not.toBeInTheDocument();
  });

  it('renders EmployeeCard and DelegationServiceControlPanel when currentDelegation is set', async () => {
    const preloadedState = buildBaseState({ currentDelegation: mockDelegation });

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.getByTestId('employee-card')).toBeInTheDocument();
    expect(screen.getByTestId('service-panel')).toBeInTheDocument();
  });

  it('renders the employee full name inside EmployeeCard', async () => {
    const preloadedState = buildBaseState({ currentDelegation: mockDelegation });

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.getByTestId('employee-card')).toHaveTextContent('John Doe');
  });

  it('passes delegationServices count to DelegationServiceControlPanel', async () => {
    const preloadedState = buildBaseState({
      currentDelegation: mockDelegation,
      delegationServices: mockServices,
    });

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.getByTestId('service-panel')).toHaveTextContent('1 services');
  });

  it('passes empty services array when delegationServices is null', async () => {
    const preloadedState = buildBaseState({
      currentDelegation: mockDelegation,
      delegationServices: null,
    });

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.getByTestId('service-panel')).toHaveTextContent('0 services');
  });

  it('renders the standard layout', async () => {
    const preloadedState = buildBaseState();

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.getByTestId('standard-layout')).toBeInTheDocument();
  });

  it('renders error inside standard layout when getDelegationError is set', async () => {
    const preloadedState = getCommonReduxMockState({
      delegations: baseDelegationsState,
      asyncAction: {
        asyncActionMap: {
          'delegations/getDelegation': {
            isLoading: false,
            isLoaded: false,
            errors: [{ message: 'errors:notFound.message' }],
          },
        },
      },
    });

    await act(async () => {
      portalRender(<DelegationsSetAccessPage />, { preloadedState });
    });

    expect(screen.getByTestId('layout-error')).toBeInTheDocument();
    expect(screen.getByTestId('layout-error')).toHaveTextContent('errors:notFound.message');
  });
});