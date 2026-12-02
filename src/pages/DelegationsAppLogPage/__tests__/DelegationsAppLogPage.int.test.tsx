import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { portalRender, screen, act } from '#shared/utils/testUtils';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getDelegationRequest, getDelegationServicesRequest } from 'store/delegations';
import {
  getDelegationProcessInstancesRequest,
  getDelegationAppLogClean,
} from 'store/delegationAppLog';
import { Order } from '#web-components/types/table';
import { Delegation } from 'api/delegations';

vi.mock('components/Delegations/components/EmployeeCard', () => ({
  default: ({ data }: any) => <div data-xpath="employee-card">{data.employeeFullName}</div>,
}));

vi.mock('components/Delegations/components/RemoveEmployeeModal', () => ({
  default: () => <div data-xpath="remove-modal" />,
}));

vi.mock('components/Delegations/components/DelegationProcessInstancesTable', () => ({
  default: ({ onFetch, filterParams }: any) => {
    React.useEffect(() => { onFetch(filterParams, true); }, []);
    return <div data-xpath="process-instances-table" />;
  },
}));

vi.mock('components/Delegations/components/DelegationHistoryTasksTable', () => ({
  default: ({ onFetch, filterParams }: any) => {
    React.useEffect(() => { onFetch(filterParams, true); }, []);
    return <div data-xpath="history-tasks-table" />;
  },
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
    useLocation: () => ({ search: '' }),
  };
});

// import after mocks
import DelegationsAppLogPage from '../DelegationsAppLogPage';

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

const baseDelegationsState = {
  delegations: null,
  delegationsPagination: null,
  foundEmployee: null,
  currentDelegation: null,
  delegationServices: null,
  errorBannerText: null,
  toggleServiceLoadingIds: [],
  updateServicePeriodSuccess: false,
};

const baseDelegationAppLogState = {
  processInstances: {
    list: [],
    filterParams: { page: 0, rowsPerPage: 10, order: Order.desc, orderField: 'startTime' },
  },
  historyTasks: {
    list: [],
    filterParams: { page: 0, rowsPerPage: 10, order: Order.desc, orderField: 'startTime' },
  },
};

const buildState = (overrides: Record<string, unknown> = {}) => getCommonReduxMockState({
  delegations: baseDelegationsState,
  delegationAppLog: baseDelegationAppLogState,
  ...overrides,
});

describe('DelegationsAppLogPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders standard layout', async () => {
    await act(async () => {
      portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState(),
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(screen.getByTestId('standard-layout')).toBeInTheDocument();
  });

  it('dispatches getDelegationRequest and getDelegationServicesRequest on mount', async () => {
    const dispatchMock = vi.fn();

    await act(async () => {
      portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState(),
        dispatchMock,
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: getDelegationRequest.type,
        payload: { delegationId: 'delegation-123' },
      }),
    );
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: getDelegationServicesRequest.type,
        payload: { delegationId: 'delegation-123' },
      }),
    );
  });

  it('does not render EmployeeCard when currentDelegation is null', async () => {
    await act(async () => {
      portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState({ delegations: { ...baseDelegationsState, currentDelegation: null } }),
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(screen.queryByTestId('employee-card')).not.toBeInTheDocument();
  });

  it('renders EmployeeCard when currentDelegation is set', async () => {
    await act(async () => {
      portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState({
          delegations: { ...baseDelegationsState, currentDelegation: mockDelegation },
        }),
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(screen.getByTestId('employee-card')).toBeInTheDocument();
    expect(screen.getByTestId('employee-card')).toHaveTextContent('John Doe');
  });

  it('renders the active (first) tab table and both tab titles', async () => {
    await act(async () => {
      portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState(),
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(screen.getByTestId('process-instances-table')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.tabs.activeApplications')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.tabs.applicationHistory')).toBeInTheDocument();
  });

  it('dispatches getDelegationProcessInstancesRequest via table onFetch', async () => {
    const dispatchMock = vi.fn();

    await act(async () => {
      portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState(),
        dispatchMock,
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: getDelegationProcessInstancesRequest.type }),
    );
  });

  it('dispatches cleanup actions on unmount', async () => {
    const dispatchMock = vi.fn();
    let unmount: () => void;

    await act(async () => {
      const result = portalRender(<DelegationsAppLogPage />, {
        preloadedState: buildState(),
        dispatchMock,
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
      unmount = result.unmount;
    });

    await act(async () => { unmount(); });

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: getDelegationAppLogClean.type }),
    );
  });

  it('renders layout error when getDelegationError is set', async () => {
    const preloadedState = getCommonReduxMockState({
      delegations: baseDelegationsState,
      delegationAppLog: baseDelegationAppLogState,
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
      portalRender(<DelegationsAppLogPage />, {
        preloadedState,
        locationSettings: { pathname: '/delegations/delegation-123/log' },
      });
    });

    expect(screen.getByTestId('layout-error')).toBeInTheDocument();
    expect(screen.getByTestId('layout-error')).toHaveTextContent('errors:notFound.message');
  });
});