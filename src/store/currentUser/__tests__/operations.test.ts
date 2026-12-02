import {
  vi, describe,
  it, expect,
  beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/user';
import { throwError } from 'rxjs';
import { getUserInfoEpic } from '../operations';
import {
  getAvatarRequest,
  getInfoRequest,
  getInfoSuccess,
  getInfoError,
} from '../slice';

vi.mock('api/user', () => {
  return {
    getInfo: vi.fn(),
    getUserPhoto: vi.fn(),
  };
});

const getInfoMock = vi.mocked(api.getInfo);
let testScheduler: TestScheduler;

describe('currentUser operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getUserInfoEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getInfoMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getInfoRequest.type },
        }) as any;
        const output$ = getUserInfoEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: getInfoSuccess.type,
            payload: [],
          },
          b: {
            type: getAvatarRequest.type,
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getInfoMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getInfoRequest.type },
        }) as any;
        const output$ = getUserInfoEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getInfoError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });
});
