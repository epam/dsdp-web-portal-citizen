import {
  vi, describe,
  it, expect,
  beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { throwError } from 'rxjs';

import * as api from 'api/processInstance';

import { getProcessInstancesEpic } from '../operations';
import {
  getProcessInstancesRequest,
  getProcessInstancesSuccess,
  getProcessInstancesError,
} from '../slice';

vi.mock('api/processInstance', () => {
  return {
    getProcessInstancesList: vi.fn(),
  };
});

const getProcessListInstancesMock = vi.mocked(api.getProcessInstancesList);
let testScheduler: TestScheduler;

describe('processInstances operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getProcessInstancesEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListInstancesMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: {
            type: getProcessInstancesRequest.type,
            payload: {
              filterParams: { page: 0, rowsPerPage: 10 },
            },
          },
        }) as any;
        const output$ = getProcessInstancesEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessInstancesSuccess.type,
            payload: {
              list: [],
              filterParams: {
                page: 0, rowsPerPage: 10,
              },
            },
          },
        });
      });
    });

    it('should call error action when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListInstancesMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: getProcessInstancesRequest.type,
            payload: {
              filterParams: { page: 0, rowsPerPage: 10 },
            },
          },
        }) as any;
        const output$ = getProcessInstancesEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessInstancesError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });
});
