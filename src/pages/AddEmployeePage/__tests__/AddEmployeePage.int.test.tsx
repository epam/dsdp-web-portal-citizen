import React from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { portalRender, screen, fireEvent, act } from '#shared/utils/testUtils';
import { getCommonReduxMockState } from 'utils/testUtils';
import { employeeLookupRequest, employeeLookupClean, removeDelegationRequest } from 'store/delegations';

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, title, description, errorBannerText }: any) => (
    <div data-xpath="standard-layout">
      <div data-xpath="layout-title">{title}</div>
      {description && <div data-xpath="layout-description">{description}</div>}
      {errorBannerText && <div data-xpath="error-banner">{errorBannerText}</div>}
      {children}
    </div>
  ),
}));

vi.mock('../components/AddEmployeeForm', async () => {
  const { useController } = await import('react-hook-form');
  return {
    default: ({ handleSearch, control }: any) => {
      useController({ name: 'personalId', control, defaultValue: 'abc1234' });
      useController({ name: 'idCardNumber', control, defaultValue: 'aa0200255' });
      return (
        <div data-xpath="add-employee-form">
          <button data-xpath="search-btn" onClick={handleSearch}>Search</button>
        </div>
      );
    },
  };
});

vi.mock('../FoundEmployee', () => ({
  default: ({ foundEmployee, handleBackButton, handleRemoveEmployee }: any) => (
    <div data-xpath="found-employee">
      {foundEmployee.employeeFullName}
      <button data-xpath="back-btn" onClick={handleBackButton}>Back</button>
      {handleRemoveEmployee && (
        <button data-xpath="remove-employee-btn" onClick={handleRemoveEmployee}>Remove</button>
      )}
    </div>
  ),
}));

vi.mock('../../../components/Delegations/components/RemoveEmployeeModal', () => ({
  default: ({ isOpen, onClose, onConfirm }: any) => (isOpen ? (
    <div data-xpath="remove-modal">
      <button data-xpath="confirm-remove" onClick={onConfirm}>Confirm</button>
      <button data-xpath="close-remove-modal" onClick={onClose}>Close</button>
    </div>
  ) : null),
}));

// import after mocks
import AddEmployeePage from '../AddEmployeePage';

const mockEmployee = {
  id: 'delegation-123',
  employeePin: 'ABC1234',
  documentNumber: 'AA12345678',
  employeeFullName: 'John Doe',
  services: [],
  lastUpdatedByName: 'Admin',
  updatedAt: '2026-09-01T10:30:00Z',
  version: 1,
};

const baseState = getCommonReduxMockState({
  delegations: {
    delegations: null,
    delegationsPagination: null,
    foundEmployee: null,
    currentDelegation: null,
    delegationServices: null,
    errorBannerText: null,
    toggleServiceLoadingIds: [],
  },
});

describe('AddEmployeePage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders the form when no employee is found', () => {
    portalRender(<AddEmployeePage />, { preloadedState: baseState });
    expect(screen.getByTestId('add-employee-form')).toBeInTheDocument();
    expect(screen.queryByTestId('found-employee')).not.toBeInTheDocument();
  });

  it('renders FoundEmployee and hides form when employee is found', () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    expect(screen.getByTestId('found-employee')).toBeInTheDocument();
    expect(screen.queryByTestId('add-employee-form')).not.toBeInTheDocument();
  });

  it('renders employeeFullName in FoundEmployee', () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('shows error banner when errorBannerText is set', () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: null,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: 'delegations.addEmployee.notFoundBanner',
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    expect(screen.getByTestId('error-banner')).toBeInTheDocument();
  });

  it('hides layout description when employee is found', () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    expect(screen.queryByTestId('layout-description')).not.toBeInTheDocument();
  });

  it('shows layout description when no employee is found', () => {
    portalRender(<AddEmployeePage />, { preloadedState: baseState });
    expect(screen.getByTestId('layout-description')).toBeInTheDocument();
  });

  it('dispatches employeeLookupClean when back button is clicked', async () => {
    const dispatchMock = vi.fn();
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state, dispatchMock });

    await act(async () => {
      fireEvent.click(screen.getByTestId('back-btn'));
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: employeeLookupClean.type }),
    );
  });

  it('dispatches employeeLookupRequest on form submit', async () => {
    const dispatchMock = vi.fn();
    portalRender(<AddEmployeePage />, { preloadedState: baseState, dispatchMock });

    await act(async () => {
      fireEvent.click(screen.getByTestId('search-btn'));
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: employeeLookupRequest.type,
        payload: { pin: 'ABC1234', documentNumber: 'AA0200255' },
      }),
    );
  });

  it('shows remove button when foundEmployee has an id', () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    expect(screen.getByTestId('remove-employee-btn')).toBeInTheDocument();
  });

  it('does not show remove button when foundEmployee has no id', () => {
    const employeeWithoutId = { ...mockEmployee, id: null };
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: employeeWithoutId,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    expect(screen.queryByTestId('remove-employee-btn')).not.toBeInTheDocument();
  });

  it('opens remove modal when remove button is clicked', async () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    await act(async () => {
      fireEvent.click(screen.getByTestId('remove-employee-btn'));
    });
    expect(screen.getByTestId('remove-modal')).toBeInTheDocument();
  });

  it('dispatches removeDelegationRequest on confirm remove', async () => {
    const dispatchMock = vi.fn();
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state, dispatchMock });
    await act(async () => {
      fireEvent.click(screen.getByTestId('remove-employee-btn'));
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('confirm-remove'));
    });
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: removeDelegationRequest.type,
        payload: { delegationId: mockEmployee.id, version: mockEmployee.version },
      }),
    );
  });

  it('closes remove modal when close button is clicked', async () => {
    const state = getCommonReduxMockState({
      delegations: {
        foundEmployee: mockEmployee,
        currentDelegation: null,
        delegationServices: null,
        errorBannerText: null,
      },
    });
    portalRender(<AddEmployeePage />, { preloadedState: state });
    await act(async () => {
      fireEvent.click(screen.getByTestId('remove-employee-btn'));
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('close-remove-modal'));
    });
    expect(screen.queryByTestId('remove-modal')).not.toBeInTheDocument();
  });
});
