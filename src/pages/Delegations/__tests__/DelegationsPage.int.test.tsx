import React from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { portalRender, screen, fireEvent, act } from '#shared/utils/testUtils';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  getDelegationsRequest,
  getDelegationsClean,
  removeDelegationRequest,
} from 'store/delegations';

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, title }: any) => (
    <div data-xpath="standard-layout">
      <div data-xpath="layout-title">{title}</div>
      {children}
    </div>
  ),
}));

vi.mock('../../../components/Delegations/components/EmployeeCard', () => ({
  default: ({ data, removeEmployee }: any) => (
    <div data-xpath={`employee-card-${data.id}`}>
      <span data-xpath={`employee-name-${data.id}`}>{data.employeeFullName}</span>
      <button data-xpath={`remove-btn-${data.id}`} onClick={removeEmployee}>Remove</button>
    </div>
  ),
}));

vi.mock('../../../components/Delegations/components/RemoveEmployeeModal', () => ({
  default: ({ isOpen, onClose, onConfirm, servicesCount }: any) => (isOpen ? (
    <div data-xpath="remove-modal">
      <span data-xpath="modal-services-count">{servicesCount}</span>
      <button data-xpath="confirm-remove" onClick={onConfirm}>Confirm</button>
      <button data-xpath="close-modal" onClick={onClose}>Close</button>
    </div>
  ) : null),
}));

vi.mock('components/Pagination', () => ({
  default: ({ page, pageCount }: any) => (
    <div data-xpath="pagination">{page}/{pageCount}</div>
  ),
}));

// import after mocks
import DelegationsPage from '../DelegationsPage';

const mockDelegations = [
  {
    id: 'del-1',
    employeePin: 'PIN1',
    employeeFullName: 'Alice Smith',
    documentNumber: 'DOC1',
    services: [
      {
        serviceId: 'svc-1', serviceName: 'S1', startDate: null, endDate: null, enabled: true,
      },
    ],
    lastUpdatedByName: 'Admin',
    updatedAt: '2026-01-01',
    version: 1,
  },
  {
    id: 'del-2',
    employeePin: 'PIN2',
    employeeFullName: 'Bob Jones',
    documentNumber: 'DOC2',
    services: [],
    lastUpdatedByName: 'Admin',
    updatedAt: '2026-01-02',
    version: 2,
  },
];

const makeState = (overrides: Record<string, unknown> = {}) => getCommonReduxMockState({
  delegations: {
    delegations: null,
    delegationsPagination: null,
    foundEmployee: null,
    currentDelegation: null,
    delegationServices: null,
    errorBannerText: null,
    toggleServiceLoadingIds: [],
    delegationRuntimeInstancesCount: null,
    ...overrides,
  },
});

describe('DelegationsPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('dispatches getDelegationsRequest on mount', () => {
    const dispatchMock = vi.fn();
    portalRender(<DelegationsPage />, { preloadedState: makeState(), dispatchMock });
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: getDelegationsRequest.type }),
    );
  });

  it('dispatches getDelegationsClean on unmount', () => {
    const dispatchMock = vi.fn();
    const { unmount } = portalRender(<DelegationsPage />, { preloadedState: makeState(), dispatchMock });
    unmount();
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: getDelegationsClean.type }),
    );
  });

  it('shows empty placeholder when delegations list is empty', () => {
    portalRender(<DelegationsPage />, { preloadedState: makeState({ delegations: [] }) });
    expect(screen.getByText('delegations.list.emptyPlaceholder')).toBeInTheDocument();
  });

  it('renders add-employee button', () => {
    portalRender(<DelegationsPage />, { preloadedState: makeState() });
    expect(screen.getByText('delegations.list.addEmployee')).toBeInTheDocument();
  });

  it('renders an EmployeeCard for each delegation', () => {
    portalRender(<DelegationsPage />, { preloadedState: makeState({ delegations: mockDelegations }) });
    expect(screen.getByTestId('employee-card-del-1')).toBeInTheDocument();
    expect(screen.getByTestId('employee-card-del-2')).toBeInTheDocument();
  });

  it('does not show remove modal initially', () => {
    portalRender(<DelegationsPage />, { preloadedState: makeState({ delegations: mockDelegations }) });
    expect(screen.queryByTestId('remove-modal')).not.toBeInTheDocument();
  });

  it('opens remove modal when removeEmployee is triggered from EmployeeCard', async () => {
    portalRender(<DelegationsPage />, { preloadedState: makeState({ delegations: mockDelegations }) });
    await act(async () => {
      fireEvent.click(screen.getByTestId('remove-btn-del-1'));
    });
    expect(screen.getByTestId('remove-modal')).toBeInTheDocument();
  });

  it('passes servicesCount from runtimeInstancesCount state to the modal', async () => {
    portalRender(<DelegationsPage />, {
      preloadedState: makeState({ delegations: mockDelegations, delegationRuntimeInstancesCount: 3 }),
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('remove-btn-del-1'));
    });
    expect(screen.getByTestId('modal-services-count')).toHaveTextContent('3');
  });

  it('passes servicesCount of 0 when runtimeInstancesCount is null', async () => {
    portalRender(<DelegationsPage />, { preloadedState: makeState({ delegations: mockDelegations }) });
    await act(async () => {
      fireEvent.click(screen.getByTestId('remove-btn-del-2'));
    });
    expect(screen.getByTestId('modal-services-count')).toHaveTextContent('0');
  });

  it('dispatches removeDelegationRequest and closes modal on confirm', async () => {
    const dispatchMock = vi.fn();
    portalRender(<DelegationsPage />, {
      preloadedState: makeState({ delegations: mockDelegations }),
      dispatchMock,
    });
    await act(async () => { fireEvent.click(screen.getByTestId('remove-btn-del-1')); });
    await act(async () => { fireEvent.click(screen.getByTestId('confirm-remove')); });
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: removeDelegationRequest.type,
        payload: { delegationId: 'del-1', version: 1 },
      }),
    );
    expect(screen.queryByTestId('remove-modal')).not.toBeInTheDocument();
  });

  it('closes modal without dispatching removeDelegationRequest when close is clicked', async () => {
    const dispatchMock = vi.fn();
    portalRender(<DelegationsPage />, {
      preloadedState: makeState({ delegations: mockDelegations }),
      dispatchMock,
    });
    await act(async () => { fireEvent.click(screen.getByTestId('remove-btn-del-1')); });
    await act(async () => { fireEvent.click(screen.getByTestId('close-modal')); });
    expect(screen.queryByTestId('remove-modal')).not.toBeInTheDocument();
    expect(dispatchMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: removeDelegationRequest.type }),
    );
  });

  it('renders pagination when pagination data is available', () => {
    const state = makeState({
      delegations: mockDelegations,
      delegationsPagination: { page: 0, totalPages: 3, totalElements: 15 },
    });
    portalRender(<DelegationsPage />, { preloadedState: state });
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  it('does not render pagination when no pagination data', () => {
    portalRender(<DelegationsPage />, {
      preloadedState: makeState({ delegations: mockDelegations, delegationsPagination: null }),
    });
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });
});