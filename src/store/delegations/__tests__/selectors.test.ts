import { describe, it, expect } from 'vitest';
import { Delegation, DelegationServiceAvailable, EmployeeLookupResult } from 'api/delegations';
import {
  selectDelegationsState,
  selectFoundEmployee,
  selectCurrentDelegation,
  selectEmployeeLookupIsLoading,
  selectEmployeeLookupErrorBannerText,
  selectGetDelegationError,
  selectDelegationServices,
  selectGetDelegationServicesIsLoading,
  selectDelegations,
  selectDelegationsPagination,
  selectGetDelegationsIsLoading,
  selectGetDelegationsError,
  selectSetDelegationServicesIsLoading,
  selectDeleteDelegationServicesIsLoading,
  selectToggleDelegationServiceIsLoading,
  selectToggleServiceLoadingIds,
} from '../selectors';
import { DelegationsState } from '../slice';

const mockEmployee: EmployeeLookupResult = {
  id: 'delegation-123',
  employeePin: 'ABC1234',
  documentNumber: 'AA12345678',
  employeeFullName: 'John Doe',
  services: [],
  lastUpdatedByName: 'Admin',
  updatedAt: '2026-09-01T10:30:00Z',
};

const mockDelegation: Delegation = {
  id: 'delegation-123',
  employeePin: 'ABC1234',
  employeeFullName: 'John Doe',
  documentNumber: 'AA12345678',
  services: [],
  lastUpdatedByName: 'Admin',
  updatedAt: '2026-09-01T10:30:00Z',
};

const mockServices: DelegationServiceAvailable[] = [
  {
    serviceId: 'svc-1',
    serviceName: 'Service 1',
    serviceDescription: 'Desc 1',
    enabled: true,
    startDate: null,
    endDate: null,
  },
];

const buildState = (delegations: DelegationsState, asyncActionMap: Record<string, any> = {}) => ({
  delegations,
  asyncAction: { asyncActionMap },
} as any);

const emptyDelegationsState: DelegationsState = {
  delegations: null,
  delegationsPagination: null,
  foundEmployee: null,
  currentDelegation: null,
  delegationServices: null,
  errorBannerText: null,
  toggleServiceLoadingIds: [],
};

describe('delegations selectors', () => {
  it('selectDelegationsState returns the delegations slice', () => {
    const state = buildState(emptyDelegationsState);
    expect(selectDelegationsState(state)).toBe(state.delegations);
  });

  describe('selectFoundEmployee', () => {
    it('returns null when no employee found', () => {
      const state = buildState(emptyDelegationsState);
      expect(selectFoundEmployee(state)).toBeNull();
    });

    it('returns employee when present', () => {
      const state = buildState({ ...emptyDelegationsState, foundEmployee: mockEmployee });
      expect(selectFoundEmployee(state)).toEqual(mockEmployee);
    });
  });

  describe('selectCurrentDelegation', () => {
    it('returns null when no current delegation', () => {
      const state = buildState(emptyDelegationsState);
      expect(selectCurrentDelegation(state)).toBeNull();
    });

    it('returns currentDelegation when present', () => {
      const state = buildState({ ...emptyDelegationsState, currentDelegation: mockDelegation });
      expect(selectCurrentDelegation(state)).toEqual(mockDelegation);
    });
  });

  describe('selectEmployeeLookupIsLoading', () => {
    it('returns true when asyncAction marks it loading', () => {
      const loading = buildState(emptyDelegationsState, {
        'delegations/employeeLookup': { isLoading: true, isLoaded: false },
      });
      expect(selectEmployeeLookupIsLoading(loading)).toBe(true);
    });

    it('returns false when no asyncAction entry', () => {
      const idle = buildState(emptyDelegationsState, {});
      expect(selectEmployeeLookupIsLoading(idle)).toBe(false);
    });
  });

  describe('selectEmployeeLookupErrorBannerText', () => {
    it('returns errorBannerText when set', () => {
      const state = buildState({ ...emptyDelegationsState, errorBannerText: 'delegations.addEmployee.notFoundBanner' });
      expect(selectEmployeeLookupErrorBannerText(state)).toBe('delegations.addEmployee.notFoundBanner');
    });

    it('returns null when not set', () => {
      const state = buildState(emptyDelegationsState);
      expect(selectEmployeeLookupErrorBannerText(state)).toBeNull();
    });
  });

  describe('selectGetDelegationError', () => {
    it('returns undefined when no errors', () => {
      const state = buildState(emptyDelegationsState, {
        'delegations/getDelegation': { isLoading: false, isLoaded: true, errors: [] },
      });
      expect(selectGetDelegationError(state)).toBeUndefined();
    });

    it('returns the first error when errors are present', () => {
      const stateWithError = buildState(
        emptyDelegationsState,
        { 'delegations/getDelegation': { isLoading: false, isLoaded: false, errors: [{ message: 'errors:notFound.message' }] } },
      );
      expect(selectGetDelegationError(stateWithError)).toEqual({ message: 'errors:notFound.message' });
    });

    it('returns undefined when asyncAction entry is absent', () => {
      const state = buildState(emptyDelegationsState, {});
      expect(selectGetDelegationError(state)).toBeUndefined();
    });
  });

  describe('selectDelegationServices', () => {
    it('returns null when delegationServices is null', () => {
      const state = buildState(emptyDelegationsState);
      expect(selectDelegationServices(state)).toBeNull();
    });

    it('returns services when present', () => {
      const state = buildState({ ...emptyDelegationsState, delegationServices: mockServices });
      expect(selectDelegationServices(state)).toEqual(mockServices);
    });

    it('returns empty array when services are empty', () => {
      const state = buildState({ ...emptyDelegationsState, delegationServices: [] });
      expect(selectDelegationServices(state)).toEqual([]);
    });
  });

  describe('selectGetDelegationServicesIsLoading', () => {
    it('returns true when asyncAction marks it loading', () => {
      const loading = buildState(emptyDelegationsState, {
        'delegations/getDelegationServices': { isLoading: true, isLoaded: false },
      });
      expect(selectGetDelegationServicesIsLoading(loading)).toBe(true);
    });

    it('returns false when not loading', () => {
      const idle = buildState(emptyDelegationsState, {
        'delegations/getDelegationServices': { isLoading: false, isLoaded: true },
      });
      expect(selectGetDelegationServicesIsLoading(idle)).toBe(false);
    });

    it('returns false when no asyncAction entry', () => {
      const state = buildState(emptyDelegationsState, {});
      expect(selectGetDelegationServicesIsLoading(state)).toBe(false);
    });
  });

  describe('selectDelegations', () => {
    it('returns null when delegations is null', () => {
      expect(selectDelegations(buildState(emptyDelegationsState))).toBeNull();
    });

    it('returns delegations when present', () => {
      const state = buildState({ ...emptyDelegationsState, delegations: [mockDelegation] });
      expect(selectDelegations(state)).toEqual([mockDelegation]);
    });
  });

  describe('selectDelegationsPagination', () => {
    it('returns null when pagination is null', () => {
      expect(selectDelegationsPagination(buildState(emptyDelegationsState))).toBeNull();
    });

    it('returns pagination when present', () => {
      const pagination = { page: 0, totalPages: 3, totalElements: 50 };
      const state = buildState({ ...emptyDelegationsState, delegationsPagination: pagination });
      expect(selectDelegationsPagination(state)).toEqual(pagination);
    });
  });

  describe('selectGetDelegationsIsLoading', () => {
    it('returns true when loading', () => {
      const state = buildState(emptyDelegationsState, {
        'delegations/getDelegations': { isLoading: true, isLoaded: false },
      });
      expect(selectGetDelegationsIsLoading(state)).toBe(true);
    });

    it('returns false when not loading', () => {
      expect(selectGetDelegationsIsLoading(buildState(emptyDelegationsState))).toBe(false);
    });
  });

  describe('selectGetDelegationsError', () => {
    it('returns undefined when no errors', () => {
      expect(selectGetDelegationsError(buildState(emptyDelegationsState))).toBeUndefined();
    });

    it('returns the first error when present', () => {
      const state = buildState(emptyDelegationsState, {
        'delegations/getDelegations': { isLoading: false, isLoaded: false, errors: [{ message: 'err' }] },
      });
      expect(selectGetDelegationsError(state)).toEqual({ message: 'err' });
    });
  });

  describe('selectSetDelegationServicesIsLoading', () => {
    it('returns true when loading', () => {
      const state = buildState(emptyDelegationsState, {
        'delegations/setDelegationServices': { isLoading: true, isLoaded: false },
      });
      expect(selectSetDelegationServicesIsLoading(state)).toBe(true);
    });

    it('returns false when not loading', () => {
      expect(selectSetDelegationServicesIsLoading(buildState(emptyDelegationsState))).toBe(false);
    });
  });

  describe('selectDeleteDelegationServicesIsLoading', () => {
    it('returns true when loading', () => {
      const state = buildState(emptyDelegationsState, {
        'delegations/deleteDelegationServices': { isLoading: true, isLoaded: false },
      });
      expect(selectDeleteDelegationServicesIsLoading(state)).toBe(true);
    });

    it('returns false when not loading', () => {
      expect(selectDeleteDelegationServicesIsLoading(buildState(emptyDelegationsState))).toBe(false);
    });
  });

  describe('selectToggleDelegationServiceIsLoading', () => {
    it('returns true when loading', () => {
      const state = buildState(emptyDelegationsState, {
        'delegations/toggleDelegationService': { isLoading: true, isLoaded: false },
      });
      expect(selectToggleDelegationServiceIsLoading(state)).toBe(true);
    });

    it('returns false when not loading', () => {
      expect(selectToggleDelegationServiceIsLoading(buildState(emptyDelegationsState))).toBe(false);
    });
  });

  describe('selectToggleServiceLoadingIds', () => {
    it('returns empty array by default', () => {
      expect(selectToggleServiceLoadingIds(buildState(emptyDelegationsState))).toEqual([]);
    });

    it('returns ids when services are toggling', () => {
      const state = buildState({ ...emptyDelegationsState, toggleServiceLoadingIds: ['svc-1', 'svc-2'] });
      expect(selectToggleServiceLoadingIds(state)).toEqual(['svc-1', 'svc-2']);
    });
  });
});