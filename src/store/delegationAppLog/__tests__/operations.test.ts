import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { throwError } from 'rxjs';
import * as delegationsApi from 'api/delegations';
import {
  getDelegationProcessInstancesEpic,
  getDelegationHistoryTasksEpic,
} from '../operations';
import {
  getDelegationProcessInstancesRequest,
  getDelegationProcessInstancesSuccess,
  getDelegationProcessInstancesError,
  getDelegationHistoryTasksRequest,
  getDelegationHistoryTasksSuccess,
  getDelegationHistoryTasksError,
} from '../slice';

vi.mock('api/delegations', () => ({
  getDelegationProcessInstances: vi.fn(),
  getDelegationHistoryTasks: vi.fn(),
}));

vi.mock('constants/errorProps', () => ({
  tryAgainNotificationErrorProps: () => ({ type: 'notification', message: 'errors:tryAgain' }),
}));

vi.mock('#shared/utils/apiHelpers', () => ({
  getCriticalErrorProps: vi.fn(() => ({ type: 'critical', message: 'errors:critical' })),
  getNotificationErrorProps: vi.fn(() => ({ type: 'notification', message: 'errors:tryAgain' })),
}));

vi.mock('localization', () => ({ default: { t: (key: string) => key } }));

const mockGetProcessInstances = vi.mocked(delegationsApi.getDelegationProcessInstances);
const mockGetHistoryTasks = vi.mocked(delegationsApi.getDelegationHistoryTasks);

const baseFilterParams = { page: 0, rowsPerPage: 10, order: 'desc', orderField: 'startTime' };
const delegationId = 'del-1';

let testScheduler: TestScheduler;

describe('delegationAppLog operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getDelegationProcessInstancesEpic', () => {
    it('dispatches success with response list and filterParams', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        mockGetProcessInstances.mockReturnValue(cold('--a', { a: { response: [] } } as any));
        const action$ = hot('-a', {
          a: getDelegationProcessInstancesRequest({ delegationId, filterParams: baseFilterParams }),
        }) as any;

        expectObservable(getDelegationProcessInstancesEpic(action$)).toBe('---a', {
          a: getDelegationProcessInstancesSuccess({ list: [], filterParams: baseFilterParams }),
        });
      });
    });

    it('passes delegationId and computed offset/limit/sort to the API', () => {
      const fp = { page: 1, rowsPerPage: 10, order: 'asc', orderField: 'startTime' };
      testScheduler.run(({ hot, cold, expectObservable }) => {
        mockGetProcessInstances.mockReturnValue(cold('-a', { a: { response: [] } } as any));
        const action$ = hot('-a', {
          a: getDelegationProcessInstancesRequest({ delegationId, filterParams: fp }),
        }) as any;
        expectObservable(getDelegationProcessInstancesEpic(action$)).toBe('--a', {
          a: getDelegationProcessInstancesSuccess({ list: [], filterParams: fp }),
        });
      });
      expect(mockGetProcessInstances).toHaveBeenCalledWith({
        delegationId,
        offset: 10,
        limit: 11,
        sort: 'asc(startTime)',
      });
    });

    it('dispatches error action on API failure', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        mockGetProcessInstances.mockImplementation(() => throwError(new Error('API error')));
        const action$ = hot('-a', {
          a: getDelegationProcessInstancesRequest({ delegationId, filterParams: baseFilterParams }),
        }) as any;

        expectObservable(getDelegationProcessInstancesEpic(action$)).toBe('-a', {
          a: { type: getDelegationProcessInstancesError.type, payload: expect.any(Object) },
        });
      });
    });
  });

  describe('getDelegationHistoryTasksEpic', () => {
    it('dispatches success with response list and filterParams', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        mockGetHistoryTasks.mockReturnValue(cold('--a', { a: { response: [] } } as any));
        const action$ = hot('-a', {
          a: getDelegationHistoryTasksRequest({ delegationId, filterParams: baseFilterParams }),
        }) as any;

        expectObservable(getDelegationHistoryTasksEpic(action$)).toBe('---a', {
          a: getDelegationHistoryTasksSuccess({ list: [], filterParams: baseFilterParams }),
        });
      });
    });

    it('passes delegationId and computed offset/limit/sort to the API', () => {
      const fp = { page: 2, rowsPerPage: 5, order: 'desc', orderField: 'endTime' };
      testScheduler.run(({ hot, cold, expectObservable }) => {
        mockGetHistoryTasks.mockReturnValue(cold('-a', { a: { response: [] } } as any));
        const action$ = hot('-a', {
          a: getDelegationHistoryTasksRequest({ delegationId, filterParams: fp }),
        }) as any;
        expectObservable(getDelegationHistoryTasksEpic(action$)).toBe('--a', {
          a: getDelegationHistoryTasksSuccess({ list: [], filterParams: fp }),
        });
      });
      expect(mockGetHistoryTasks).toHaveBeenCalledWith({
        delegationId,
        offset: 10,
        limit: 6,
        sort: 'desc(endTime)',
      });
    });

    it('dispatches error action on API failure', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        mockGetHistoryTasks.mockImplementation(() => throwError(new Error('API error')));
        const action$ = hot('-a', {
          a: getDelegationHistoryTasksRequest({ delegationId, filterParams: baseFilterParams }),
        }) as any;

        expectObservable(getDelegationHistoryTasksEpic(action$)).toBe('-a', {
          a: { type: getDelegationHistoryTasksError.type, payload: expect.any(Object) },
        });
      });
    });
  });
});