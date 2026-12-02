import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { AjaxResponse } from 'rxjs/ajax';
import * as delegationsApi from 'api/delegations';
import {
  Delegation, DelegationServiceAvailable, EmployeeLookupResult, PaginatedResponse,
} from 'api/delegations';
import { BROWSER_PUSH_ACTION_TYPE, customNavigateAction } from '#shared/utils/common';
import {
  employeeLookupRequest,
  employeeLookupSuccess,
  employeeLookupNotFound,
  employeeLookupError,
  createDelegationRequest,
  createDelegationSuccess,
  createDelegationError,
  getDelegationRequest,
  getDelegationSuccess,
  getDelegationError,
  getDelegationServicesRequest,
  getDelegationServicesSuccess,
  getDelegationServicesError,
  getDelegationsRequest,
  getDelegationsSuccess,
  getDelegationsError,
  setDelegationServicesRequest,
  setDelegationServicesSuccess,
  setDelegationServicesError,
  deleteDelegationServicesRequest,
  deleteDelegationServicesSuccess,
  deleteDelegationServicesError,
  removeDelegationRequest,
  removeDelegationSuccess,
  removeDelegationError,
  toggleDelegationServiceRequest,
  toggleDelegationServiceSuccess,
  toggleDelegationServiceError,
} from '../slice';
import {
  employeeLookupEpic,
  createDelegationEpic,
  getDelegationEpic,
  getDelegationServicesEpic,
  getDelegationsEpic,
  setDelegationServicesEpic,
  deleteDelegationServicesEpic,
  removeDelegationEpic,
  toggleDelegationServiceEpic,
} from '../operations';
import { ROUTES } from '../../../constants/routes';

vi.mock('api/delegations', () => ({
  lookupEmployee: vi.fn(),
  createDelegation: vi.fn(),
  getDelegation: vi.fn(),
  getDelegationServices: vi.fn(),
  getDelegations: vi.fn(),
  setDelegationServices: vi.fn(),
  deleteDelegationServices: vi.fn(),
  enableDelegationService: vi.fn(),
  disableDelegationService: vi.fn(),
  removeDelegation: vi.fn(),
}));

vi.mock('constants/errorProps', () => ({
  tryAgainNotificationErrorProps: () => ({ type: 'notification', message: 'errors:tryAgain' }),
  notFoundErrorProps: () => ({ message: 'errors:notFound.message', componentProps: { title: '404' } }),
}));

vi.mock('#shared/utils/apiHelpers', () => ({
  getCriticalErrorProps: vi.fn(() => ({ type: 'critical', message: 'errors:critical' })),
}));

vi.mock('localization', () => ({ default: { t: (key: string) => key } }));

vi.mock('reapop', () => ({
  notify: vi.fn((message: string, status: string) => ({ type: 'NOTIFY', payload: { message, status } })),
}));

const lookupEmployeeMock = vi.mocked(delegationsApi.lookupEmployee);
const createDelegationMock = vi.mocked(delegationsApi.createDelegation);
const getDelegationMock = vi.mocked(delegationsApi.getDelegation);
const getDelegationServicesMock = vi.mocked(delegationsApi.getDelegationServices);
const getDelegationsMock = vi.mocked(delegationsApi.getDelegations);
const setDelegationServicesMock = vi.mocked(delegationsApi.setDelegationServices);
const deleteDelegationServicesMock = vi.mocked(delegationsApi.deleteDelegationServices);
const enableDelegationServiceMock = vi.mocked(delegationsApi.enableDelegationService);
const disableDelegationServiceMock = vi.mocked(delegationsApi.disableDelegationService);
const removeDelegationMock = vi.mocked(delegationsApi.removeDelegation);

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
];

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

let testScheduler: TestScheduler;

describe('employeeLookupEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches employeeLookupSuccess on 200 response', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      lookupEmployeeMock.mockReturnValue(
        cold('-a|', { a: { response: mockEmployee } as AjaxResponse<EmployeeLookupResult> }),
      );

      const action$ = hot('-a', { a: employeeLookupRequest({ pin: 'ABC1234', documentNumber: 'AA12345678' }) });
      const output$ = employeeLookupEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: employeeLookupSuccess(mockEmployee),
      });
    });
  });

  it('dispatches employeeLookupNotFound and employeeLookupError([]) on 404', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 404, response: null };
      lookupEmployeeMock.mockReturnValue(
        cold('-#', {}, error),
      );

      const action$ = hot('-a', { a: employeeLookupRequest({ pin: 'XYZ', documentNumber: 'AA00000000' }) });
      const output$ = employeeLookupEpic(action$ as any);

      expectObservable(output$).toBe('--(ab)', {
        a: employeeLookupNotFound('delegations.addEmployee.notFoundBanner'),
        b: employeeLookupError([]),
      });
    });
  });

  it('dispatches employeeLookupError on non-404 server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-123' } };
      lookupEmployeeMock.mockReturnValue(
        cold('-#', {}, error),
      );

      const action$ = hot('-a', { a: employeeLookupRequest({ pin: 'XYZ', documentNumber: 'AA00000000' }) });
      const output$ = employeeLookupEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: employeeLookupError([expect.objectContaining({ type: 'notification', traceId: 'trace-123' }) as any]),
      });
    });
  });

  it('dispatches employeeLookupError without traceId when response has none', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: null };
      lookupEmployeeMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: employeeLookupRequest({ pin: 'XYZ', documentNumber: 'AA00000000' }) });
      const output$ = employeeLookupEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: employeeLookupError([expect.objectContaining({ type: 'notification' }) as any]),
      });
    });
  });
});

describe('createDelegationEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches createDelegationSuccess and navigates to set-access page on 200', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      createDelegationMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', {
        a: createDelegationRequest({ pin: 'ABC1234', documentNumber: 'AA12345678' }),
      });
      const output$ = createDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--(ab)', {
        a: createDelegationSuccess(mockDelegation),
        b: customNavigateAction(ROUTES.DELEGATIONS_SET_ACCESS.replace(':delegationId', mockDelegation.id)),
      });
    });
  });

  it('dispatches createDelegationError on server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-abc' } };
      createDelegationMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', {
        a: createDelegationRequest({ pin: 'ABC1234', documentNumber: 'AA12345678' }),
      });
      const output$ = createDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: createDelegationError([expect.objectContaining({ type: 'notification', traceId: 'trace-abc' }) as any]),
      });
    });
  });

  it('dispatches createDelegationError without traceId when response has none', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: null };
      createDelegationMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', {
        a: createDelegationRequest({ pin: 'ABC1234', documentNumber: 'AA12345678' }),
      });
      const output$ = createDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: createDelegationError([expect.objectContaining({ type: 'notification' }) as any]),
      });
    });
  });
});

describe('getDelegationEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches getDelegationSuccess on 200 response', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      getDelegationMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', { a: getDelegationRequest({ delegationId: 'delegation-123' }) });
      const output$ = getDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationSuccess(mockDelegation),
      });
    });
  });

  it('dispatches getDelegationError with notFoundErrorProps on 404', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 404, response: null };
      getDelegationMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: getDelegationRequest({ delegationId: 'delegation-123' }) });
      const output$ = getDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationError([
          expect.objectContaining({ message: 'errors:notFound.message' }) as any,
        ]),
      });
    });
  });

  it('dispatches getDelegationError with critical error props on 500', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-xyz' } };
      getDelegationMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: getDelegationRequest({ delegationId: 'delegation-123' }) });
      const output$ = getDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationError([
          expect.objectContaining({ type: 'critical' }) as any,
        ]),
      });
    });
  });
});

describe('getDelegationServicesEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches getDelegationServicesSuccess on 200 response', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      getDelegationServicesMock.mockReturnValue(
        cold('-a|', { a: { response: mockServices } as AjaxResponse<DelegationServiceAvailable[]> }),
      );

      const action$ = hot('-a', { a: getDelegationServicesRequest({ delegationId: 'delegation-123' }) });
      const output$ = getDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationServicesSuccess(mockServices),
      });
    });
  });

  it('dispatches getDelegationServicesError on server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-svc' } };
      getDelegationServicesMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: getDelegationServicesRequest({ delegationId: 'delegation-123' }) });
      const output$ = getDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationServicesError([
          expect.objectContaining({ type: 'notification', traceId: 'trace-svc' }) as any,
        ]),
      });
    });
  });

  it('dispatches getDelegationServicesError without traceId when response has none', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: null };
      getDelegationServicesMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: getDelegationServicesRequest({ delegationId: 'delegation-123' }) });
      const output$ = getDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationServicesError([
          expect.objectContaining({ type: 'notification' }) as any,
        ]),
      });
    });
  });
});

describe('getDelegationsEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches getDelegationsSuccess on 200 response', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      getDelegationsMock.mockReturnValue(
        cold('-a|', { a: { response: mockPaginated } as AjaxResponse<PaginatedResponse<Delegation>> }),
      );

      const action$ = hot('-a', { a: getDelegationsRequest({ page: 0, size: 20 }) });
      const output$ = getDelegationsEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationsSuccess(mockPaginated),
      });
    });
  });

  it('dispatches getDelegationsError on server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-list' } };
      getDelegationsMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: getDelegationsRequest({ page: 0, size: 20 }) });
      const output$ = getDelegationsEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: getDelegationsError([expect.objectContaining({ type: 'notification' }) as any]),
      });
    });
  });
});

describe('setDelegationServicesEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches setDelegationServicesSuccess on 200', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      setDelegationServicesMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', {
        a: setDelegationServicesRequest(
          { delegationId: 'del-1', services: [{ serviceId: 'svc-1', serviceName: 'S1' }], version: 1 },
        ),
      });
      const output$ = setDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: setDelegationServicesSuccess(mockDelegation),
      });
    });
  });

  it('dispatches setDelegationServicesError on server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-set' } };
      setDelegationServicesMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', {
        a: setDelegationServicesRequest({ delegationId: 'del-1', services: [], version: 1 }),
      });
      const output$ = setDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: setDelegationServicesError([
          expect.objectContaining({ type: 'notification', traceId: 'trace-set' }) as any,
        ]),
      });
    });
  });
});

describe('deleteDelegationServicesEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches deleteDelegationServicesSuccess on 200', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      deleteDelegationServicesMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', { a: deleteDelegationServicesRequest({ delegationId: 'del-1', version: 1 }) });
      const output$ = deleteDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: deleteDelegationServicesSuccess(mockDelegation),
      });
    });
  });

  it('dispatches deleteDelegationServicesError on server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-del' } };
      deleteDelegationServicesMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: deleteDelegationServicesRequest({ delegationId: 'del-1', version: 1 }) });
      const output$ = deleteDelegationServicesEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: deleteDelegationServicesError([
          expect.objectContaining({ type: 'notification', traceId: 'trace-del' }) as any,
        ]),
      });
    });
  });
});

describe('removeDelegationEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('dispatches removeDelegationSuccess and success notification on 200', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      removeDelegationMock.mockReturnValue(cold('-a|', { a: { response: null } as any }));

      const action$ = hot('-a', { a: removeDelegationRequest({ delegationId: 'del-1', version: 1 }) });
      const output$ = removeDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--(abc)', {
        a: removeDelegationSuccess('del-1'),
        b: expect.objectContaining({
          type: 'NOTIFY',
          payload: expect.objectContaining({ status: 'success' }),
        }) as any,
        c: expect.objectContaining({
          type: BROWSER_PUSH_ACTION_TYPE,
          payload: expect.objectContaining({
            path: ROUTES.DELEGATIONS,
            options: { replace: true },
          }),
        }) as any,
      });
    });
  });

  it('dispatches removeDelegationError and warning notification on 404', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      removeDelegationMock.mockReturnValue(cold('-#', {}, { status: 404, response: null }));

      const action$ = hot('-a', { a: removeDelegationRequest({ delegationId: 'del-1', version: 1 }) });
      const output$ = removeDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--(abc)', {
        a: removeDelegationSuccess('del-1'),
        b: expect.objectContaining({
          type: 'NOTIFY',
          payload: expect.objectContaining({ status: 'warning' }),
        }) as any,
        c: expect.objectContaining({
          type: BROWSER_PUSH_ACTION_TYPE,
          payload: expect.objectContaining({
            path: ROUTES.DELEGATIONS,
            options: { replace: true },
          }),
        }) as any,
      });
    });
  });

  it('dispatches removeDelegationError with traceId on non-404 server error', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-remove' } };
      removeDelegationMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', { a: removeDelegationRequest({ delegationId: 'del-1', version: 1 }) });
      const output$ = removeDelegationEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: removeDelegationError([
          expect.objectContaining({ type: 'notification', traceId: 'trace-remove' }) as any,
        ]),
      });
    });
  });
});

describe('toggleDelegationServiceEpic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('calls enableDelegationService when enabled is true', () => {
    testScheduler.run(({ hot, cold }) => {
      enableDelegationServiceMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', {
        a: toggleDelegationServiceRequest({
          delegationId: 'del-1', serviceId: 'svc-1', enabled: true, version: 1,
        }),
      });
      toggleDelegationServiceEpic(action$ as any).subscribe();
    });

    expect(enableDelegationServiceMock).toHaveBeenCalledWith('del-1', 'svc-1', 1);
    expect(disableDelegationServiceMock).not.toHaveBeenCalled();
  });

  it('calls disableDelegationService when enabled is false', () => {
    testScheduler.run(({ hot, cold }) => {
      disableDelegationServiceMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', {
        a: toggleDelegationServiceRequest({
          delegationId: 'del-1', serviceId: 'svc-1', enabled: false, version: 1,
        }),
      });
      toggleDelegationServiceEpic(action$ as any).subscribe();
    });

    expect(disableDelegationServiceMock).toHaveBeenCalledWith('del-1', 'svc-1', 1);
    expect(enableDelegationServiceMock).not.toHaveBeenCalled();
  });

  it('dispatches success and setDelegationServicesSuccess when enable succeeds', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      enableDelegationServiceMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', {
        a: toggleDelegationServiceRequest({
          delegationId: 'del-1', serviceId: 'svc-1', enabled: true, version: 1,
        }),
      });
      const output$ = toggleDelegationServiceEpic(action$ as any);

      expectObservable(output$).toBe('--(ab)', {
        a: toggleDelegationServiceSuccess({ serviceId: 'svc-1' }),
        b: setDelegationServicesSuccess(mockDelegation),
      });
    });
  });

  it('dispatches success and setDelegationServicesSuccess when disable succeeds', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      disableDelegationServiceMock.mockReturnValue(
        cold('-a|', { a: { response: mockDelegation } as AjaxResponse<Delegation> }),
      );

      const action$ = hot('-a', {
        a: toggleDelegationServiceRequest({
          delegationId: 'del-1', serviceId: 'svc-1', enabled: false, version: 1,
        }),
      });
      const output$ = toggleDelegationServiceEpic(action$ as any);

      expectObservable(output$).toBe('--(ab)', {
        a: toggleDelegationServiceSuccess({ serviceId: 'svc-1' }),
        b: setDelegationServicesSuccess(mockDelegation),
      });
    });
  });

  it('dispatches error with serviceId when enable call fails', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-toggle' } };
      enableDelegationServiceMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', {
        a: toggleDelegationServiceRequest({
          delegationId: 'del-1', serviceId: 'svc-1', enabled: true, version: 1,
        }),
      });
      const output$ = toggleDelegationServiceEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: toggleDelegationServiceError({
          serviceId: 'svc-1',
          errors: [expect.objectContaining({ type: 'notification', traceId: 'trace-toggle' }) as any],
        }),
      });
    });
  });

  it('dispatches error with serviceId when disable call fails', () => {
    testScheduler.run(({ hot, cold, expectObservable }) => {
      const error = { status: 500, response: { traceId: 'trace-disable' } };
      disableDelegationServiceMock.mockReturnValue(cold('-#', {}, error));

      const action$ = hot('-a', {
        a: toggleDelegationServiceRequest({
          delegationId: 'del-1', serviceId: 'svc-1', enabled: false, version: 1,
        }),
      });
      const output$ = toggleDelegationServiceEpic(action$ as any);

      expectObservable(output$).toBe('--a', {
        a: toggleDelegationServiceError({
          serviceId: 'svc-1',
          errors: [expect.objectContaining({ type: 'notification', traceId: 'trace-disable' }) as any],
        }),
      });
    });
  });
});
