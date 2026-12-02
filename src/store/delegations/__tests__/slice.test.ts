import { describe, it, expect } from 'vitest';
import {
  Delegation, DelegationServiceAvailable, EmployeeLookupResult, PaginatedResponse,
} from 'api/delegations';
import reducer, {
  DelegationsState,
  employeeLookupRequest,
  employeeLookupError,
  employeeLookupSuccess,
  employeeLookupNotFound,
  employeeLookupClean,
  createDelegationSuccess,
  getDelegationSuccess,
  getDelegationServicesSuccess,
  getDelegationsSuccess,
  getDelegationsClean,
  setDelegationServicesSuccess,
  deleteDelegationServicesSuccess,
  removeDelegationSuccess,
  toggleDelegationServiceRequest,
  toggleDelegationServiceSuccess,
  toggleDelegationServiceError,
} from '../slice';

const initialState: DelegationsState = {
  delegations: null,
  delegationsPagination: null,
  foundEmployee: null,
  currentDelegation: null,
  delegationServices: null,
  errorBannerText: null,
  toggleServiceLoadingIds: [],
  updateServicePeriodSuccess: false,
  delegationRuntimeInstancesCount: null,
};

const mockEmployee: EmployeeLookupResult = {
  id: 'delegation-123',
  employeePin: 'ABC1234',
  documentNumber: 'AA12345678',
  employeeFullName: 'John Doe',
  services: [],
  lastUpdatedByName: 'Admin',
  updatedAt: '2026-09-01T10:30:00Z',
  version: null,
};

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
    serviceDescription: 'Desc 1',
    enabled: true,
    startDate: null,
    endDate: null,
  },
  {
    serviceId: 'svc-2',
    serviceName: 'Service 2',
    serviceDescription: 'Desc 2',
    enabled: false,
    startDate: null,
    endDate: null,
  },
];

describe('delegations slice', () => {
  it('returns initial state', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  describe('employeeLookupRequest', () => {
    it('clears previous results and errorBannerText', () => {
      const prev: DelegationsState = {
        ...initialState,
        foundEmployee: mockEmployee,
        errorBannerText: 'delegations.addEmployee.notFoundBanner',
      };
      const next = reducer(prev, employeeLookupRequest({ pin: 'ABC1234', documentNumber: 'AA12345678' }));
      expect(next.foundEmployee).toBeNull();
      expect(next.errorBannerText).toBeNull();
    });
  });

  describe('employeeLookupSuccess', () => {
    it('stores employee and clears errorBannerText', () => {
      const prev: DelegationsState = { ...initialState, errorBannerText: 'some error' };
      const next = reducer(prev, employeeLookupSuccess(mockEmployee));
      expect(next.foundEmployee).toEqual(mockEmployee);
      expect(next.errorBannerText).toBeNull();
    });
  });

  describe('employeeLookupNotFound', () => {
    it('stores errorBannerText and clears employee', () => {
      const prev: DelegationsState = { ...initialState, foundEmployee: mockEmployee };
      const next = reducer(prev, employeeLookupNotFound('delegations.addEmployee.notFoundBanner'));
      expect(next.foundEmployee).toBeNull();
      expect(next.errorBannerText).toBe('delegations.addEmployee.notFoundBanner');
    });
  });

  describe('employeeLookupClean', () => {
    it('clears foundEmployee, currentDelegation and errorBannerText', () => {
      const prev: DelegationsState = {
        ...initialState,
        foundEmployee: mockEmployee,
        currentDelegation: mockDelegation,
        delegationServices: mockServices,
        errorBannerText: 'delegations.addEmployee.notFoundBanner',
      };
      const next = reducer(prev, employeeLookupClean());
      expect(next.foundEmployee).toBeNull();
      expect(next.currentDelegation).toBeNull();
      expect(next.errorBannerText).toBeNull();
    });

    it('does not clear delegationServices', () => {
      const prev: DelegationsState = { ...initialState, delegationServices: mockServices };
      const next = reducer(prev, employeeLookupClean());
      expect(next.delegationServices).toEqual(mockServices);
    });
  });

  describe('employeeLookupError', () => {
    it('does not change slice state (handled by asyncAction)', () => {
      const prev: DelegationsState = { ...initialState };
      const next = reducer(prev, employeeLookupError([]));
      expect(next).toEqual(prev);
    });
  });

  describe('createDelegationSuccess', () => {
    it('stores currentDelegation', () => {
      const next = reducer({ ...initialState }, createDelegationSuccess(mockDelegation));
      expect(next.currentDelegation).toEqual(mockDelegation);
    });

    it('does not affect other state fields', () => {
      const prev: DelegationsState = { ...initialState, foundEmployee: mockEmployee, errorBannerText: 'some error' };
      const next = reducer(prev, createDelegationSuccess(mockDelegation));
      expect(next.foundEmployee).toEqual(mockEmployee);
      expect(next.errorBannerText).toBe('some error');
    });
  });

  describe('getDelegationSuccess', () => {
    it('stores currentDelegation', () => {
      const next = reducer({ ...initialState }, getDelegationSuccess(mockDelegation));
      expect(next.currentDelegation).toEqual(mockDelegation);
    });

    it('replaces an existing currentDelegation', () => {
      const updatedDelegation: Delegation = { ...mockDelegation, employeeFullName: 'Jane Doe' };
      const prev: DelegationsState = { ...initialState, currentDelegation: mockDelegation };
      const next = reducer(prev, getDelegationSuccess(updatedDelegation));
      expect(next.currentDelegation).toEqual(updatedDelegation);
    });
  });

  describe('getDelegationServicesSuccess', () => {
    it('stores delegationServices', () => {
      const next = reducer({ ...initialState }, getDelegationServicesSuccess(mockServices));
      expect(next.delegationServices).toEqual(mockServices);
    });

    it('stores an empty array when no services provided', () => {
      const prev: DelegationsState = { ...initialState, delegationServices: mockServices };
      const next = reducer(prev, getDelegationServicesSuccess([]));
      expect(next.delegationServices).toEqual([]);
    });
  });

  describe('getDelegationsSuccess', () => {
    const mockPaginated: PaginatedResponse<Delegation> = {
      content: [mockDelegation],
      number: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
      hasContent: true,
      numberOfElements: 1,
    };

    it('stores delegations from content', () => {
      const next = reducer({ ...initialState }, getDelegationsSuccess(mockPaginated));
      expect(next.delegations).toEqual([mockDelegation]);
    });

    it('stores pagination metadata', () => {
      const next = reducer({ ...initialState }, getDelegationsSuccess(mockPaginated));
      expect(next.delegationsPagination).toEqual({ page: 0, totalPages: 1, totalElements: 1 });
    });

    it('stores empty list when content is empty', () => {
      const empty = { ...mockPaginated, content: [], totalElements: 0, hasContent: false, numberOfElements: 0 };
      const next = reducer({ ...initialState }, getDelegationsSuccess(empty));
      expect(next.delegations).toEqual([]);
      expect(next.delegationsPagination?.totalElements).toBe(0);
    });
  });

  describe('getDelegationsClean', () => {
    it('clears delegations and pagination', () => {
      const prev: DelegationsState = {
        ...initialState,
        delegations: [mockDelegation],
        delegationsPagination: { page: 0, totalPages: 1, totalElements: 1 },
      };
      const next = reducer(prev, getDelegationsClean());
      expect(next.delegations).toBeNull();
      expect(next.delegationsPagination).toBeNull();
    });

    it('does not affect other state fields', () => {
      const prev: DelegationsState = { ...initialState, foundEmployee: mockEmployee };
      const next = reducer(prev, getDelegationsClean());
      expect(next.foundEmployee).toEqual(mockEmployee);
    });
  });

  describe('setDelegationServicesSuccess', () => {
    it('patches currentDelegation and delegationServices enabled from the returned delegation', () => {
      const mockDelegation: Delegation = {
        id: 'del-1',
        employeePin: 'PIN1',
        employeeFullName: 'Jane Doe',
        documentNumber: 'DOC1',
        services: [{ serviceId: 'svc-1', serviceName: 'S1', startDate: null, endDate: null, enabled: true }],
        lastUpdatedByName: 'Admin',
        updatedAt: '2024-01-01',
      };
      const existing: DelegationServiceAvailable[] = [
        {
          serviceId: 'svc-1', serviceName: 'S1', startDate: null, endDate: null,
          enabled: false, serviceDescription: 'desc',
        },
      ];
      const prev: DelegationsState = { ...initialState, delegationServices: existing };
      const next = reducer(prev, setDelegationServicesSuccess(mockDelegation));
      expect(next.currentDelegation).toEqual(mockDelegation);
      expect(next.delegationServices![0].enabled).toBe(true);
      expect(next.delegationServices![0].serviceDescription).toBe('desc');
    });
  });

  describe('deleteDelegationServicesSuccess', () => {
    it('updates currentDelegation and disables services present in the response', () => {
      const delegation: Delegation = {
        ...mockDelegation,
        services: [{ serviceId: 'svc-1', serviceName: 'S1', startDate: null, endDate: null, enabled: false }],
      };
      const prev: DelegationsState = {
        ...initialState,
        delegationServices: [
          {
            serviceId: 'svc-1', serviceName: 'S1', startDate: null, endDate: null,
            enabled: true, serviceDescription: 'desc',
          },
          {
            serviceId: 'svc-2', serviceName: 'S2', startDate: null, endDate: null,
            enabled: true, serviceDescription: 'desc2',
          },
        ],
      };
      const next = reducer(prev, deleteDelegationServicesSuccess(delegation));
      expect(next.currentDelegation).toEqual(delegation);
      expect(next.delegationServices![0].enabled).toBe(false);
      expect(next.delegationServices![1].enabled).toBe(true);
    });

    it('sets delegationServices to null when it was null', () => {
      const next = reducer(initialState, deleteDelegationServicesSuccess(mockDelegation));
      expect(next.delegationServices).toBeNull();
      expect(next.currentDelegation).toEqual(mockDelegation);
    });
  });

  describe('removeDelegationSuccess', () => {
    const del1: Delegation = {
      id: 'del-1',
      employeePin: 'P1',
      employeeFullName: 'Alice',
      documentNumber: 'D1',
      services: [],
      lastUpdatedByName: 'Admin',
      updatedAt: '2026-01-01',
      version: 1,
    };
    const del2: Delegation = {
      id: 'del-2',
      employeePin: 'P2',
      employeeFullName: 'Bob',
      documentNumber: 'D2',
      services: [],
      lastUpdatedByName: 'Admin',
      updatedAt: '2026-01-02',
      version: 1,
    };

    it('removes the matching delegation from the list', () => {
      const prev: DelegationsState = { ...initialState, delegations: [del1, del2] };
      const next = reducer(prev, removeDelegationSuccess('del-1'));
      expect(next.delegations).toEqual([del2]);
    });

    it('leaves the list unchanged when id does not match any delegation', () => {
      const prev: DelegationsState = { ...initialState, delegations: [del1, del2] };
      const next = reducer(prev, removeDelegationSuccess('del-unknown'));
      expect(next.delegations).toEqual([del1, del2]);
    });

    it('returns an empty array when delegations is null', () => {
      const prev: DelegationsState = { ...initialState, delegations: null };
      const next = reducer(prev, removeDelegationSuccess('del-1'));
      expect(next.delegations).toEqual([]);
    });

    it('returns empty array when only delegation is removed', () => {
      const prev: DelegationsState = { ...initialState, delegations: [del1] };
      const next = reducer(prev, removeDelegationSuccess('del-1'));
      expect(next.delegations).toEqual([]);
    });
  });

  describe('toggleDelegationServiceRequest', () => {
    it('adds serviceId to toggleServiceLoadingIds', () => {
      const prev: DelegationsState = { ...initialState };
      const next = reducer(prev, toggleDelegationServiceRequest({ delegationId: 'd-1', serviceId: 'svc-1', enabled: true, version: 1 }));
      expect(next.toggleServiceLoadingIds).toEqual(['svc-1']);
    });

    it('accumulates multiple in-flight serviceIds', () => {
      const prev: DelegationsState = { ...initialState, toggleServiceLoadingIds: ['svc-1'] };
      const next = reducer(prev, toggleDelegationServiceRequest({ delegationId: 'd-1', serviceId: 'svc-2', enabled: false, version: 1 }));
      expect(next.toggleServiceLoadingIds).toEqual(['svc-1', 'svc-2']);
    });
  });

  describe('toggleDelegationServiceSuccess', () => {
    it('removes the completed serviceId from toggleServiceLoadingIds', () => {
      const prev: DelegationsState = { ...initialState, toggleServiceLoadingIds: ['svc-1', 'svc-2'] };
      const next = reducer(prev, toggleDelegationServiceSuccess({ serviceId: 'svc-1' }));
      expect(next.toggleServiceLoadingIds).toEqual(['svc-2']);
    });

    it('is a no-op when serviceId is not in the list', () => {
      const prev: DelegationsState = { ...initialState, toggleServiceLoadingIds: ['svc-1'] };
      const next = reducer(prev, toggleDelegationServiceSuccess({ serviceId: 'unknown' }));
      expect(next.toggleServiceLoadingIds).toEqual(['svc-1']);
    });
  });

  describe('toggleDelegationServiceError', () => {
    it('removes the errored serviceId from toggleServiceLoadingIds', () => {
      const prev: DelegationsState = { ...initialState, toggleServiceLoadingIds: ['svc-1', 'svc-2'] };
      const next = reducer(prev, toggleDelegationServiceError({ serviceId: 'svc-1', errors: [] }));
      expect(next.toggleServiceLoadingIds).toEqual(['svc-2']);
    });

    it('is a no-op when serviceId is not in the list', () => {
      const prev: DelegationsState = { ...initialState, toggleServiceLoadingIds: ['svc-1'] };
      const next = reducer(prev, toggleDelegationServiceError({ serviceId: 'unknown', errors: [] }));
      expect(next.toggleServiceLoadingIds).toEqual(['svc-1']);
    });
  });
});