import {
  vi,
  describe,
  beforeEach,
  it,
  expect,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/notifications';
import { throwError } from 'rxjs';

import {
  getNotificationListRequest,
  getNotificationListError,
  getNotificationListSuccess,
  acknowledgeNotificationRequest,
  acknowledgeNotificationSuccess,
} from '../slice';
import {
  acknowledgeNotificationEpic,
  getNotificationListEpic,
} from '../operations';

vi.mock('api/notifications', () => {
  return {
    getNotificationList: vi.fn(),
    acknowledgeNotification: vi.fn(),
  };
});

vi.mock('reapop', () => {
  return {
    notify: vi.fn(),
  };
});

const getNotificationListMock = vi.mocked(api.getNotificationList);
const acknowledgeNotificationMock = vi.mocked(api.acknowledgeNotification);

let testScheduler: TestScheduler;

describe('notifications operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getNotificationListEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getNotificationListMock.mockReturnValue(cold('--a', { a: response as any }));
        const action$ = hot('-a', {
          a: {
            type: getNotificationListRequest.type,
            payload: {
              paginationParams: { page: 0, rowsPerPage: 10 },
            },
          },
        }) as any;
        const output$ = getNotificationListEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getNotificationListSuccess.type,
            payload: {
              list: [],
              paginationParams: { page: 0, rowsPerPage: 10 },
            },
          },
        });
      });
    });

    it.skip('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getNotificationListMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: getNotificationListRequest.type,
            payload: {
              paginationParams: { page: 0, rowsPerPage: 10 },
              isInitialRequest: true,
            },
          },
        }) as any;
        const output$ = getNotificationListEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getNotificationListError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });

  describe('acknowledgeNotificationEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        acknowledgeNotificationMock.mockReturnValue(cold('--a', { a: response as any }));
        const action$ = hot('-a', {
          a: {
            type: acknowledgeNotificationRequest.type,
            payload: {
              notificationId: '1',
            },
          },
        }) as any;
        const output$ = acknowledgeNotificationEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: acknowledgeNotificationSuccess.type,
            payload: {
              notificationId: '1',
            },
          },
        });
      });
    });

    it.skip('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        acknowledgeNotificationMock.mockImplementation(() => throwError(() => new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: acknowledgeNotificationRequest.type,
            payload: {
              notificationId: '1',
            },
          },
        }) as any;
        const output$ = acknowledgeNotificationEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getNotificationListError.type,
            payload: {},
          },
        });
      });
    });
  });
});
