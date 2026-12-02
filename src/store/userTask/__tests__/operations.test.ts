import {
  vi, describe, it, expect,
  beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';

import * as api from 'api/taskManagement';
import * as formApi from 'api/formInteraction';

import { ROUTES } from 'constants/routes';
import { throwError } from 'rxjs';
import { tryAgainNotificationErrorProps } from 'constants/errorProps';
import { AjaxError } from 'rxjs/ajax';
import i18n from 'localization';
import { notify } from 'reapop';
import { getCriticalErrorProps } from '#shared/utils/apiHelpers';
import { BROWSER_PUSH_ACTION_TYPE } from '#shared/utils/common';
import {
  getFormSuccess,
  getTaskRequest,
  getTaskError,
  getTaskSuccess,
  getPendingTaskRequest,
  getPendingTaskSuccess,
  getPendingTaskError,
  saveTaskSuccess,
  saveTaskRequest,
  saveTaskError,
} from '../slice';
import {
  getFormByTaskIdEpic, getPendingTaskEpic, saveTaskEpic,
} from '../operations';

vi.mock('api/taskManagement', () => {
  return {
    getTaskById: vi.fn(),
    completeTask: vi.fn(),
    completeSignTask: vi.fn(),
    getPendingTasksList: vi.fn(),
    getPendingTaskIdsList: vi.fn(),
    saveTask: vi.fn(),
  };
});

vi.mock('api/formInteraction', () => {
  return {
    getForm: vi.fn(),
  };
});

vi.mock('api/processInstance', () => {
  return {
    getProcessInstanceHistory: vi.fn(),
  };
});

vi.mock('reapop', async (importOriginal) => {
  const reapop: typeof import('reapop') = await importOriginal();
  return {
    ...reapop,
    notify: vi.fn(),
  };
});

const notifyMock = vi.mocked(notify);
const getTaskByIdApiMock = vi.mocked(api.getTaskById);
const getFormApiMock = vi.mocked(formApi.getForm);
const getPendingTaskIdsListApiMock = vi.mocked(api.getPendingTaskIdsList);
const saveTaskMock = vi.mocked(api.saveTask);

let testScheduler: TestScheduler;

describe('userTask operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getFormByTaskIdEpic', () => {
    it('should call getTaskSuccess and getFormSuccess actions', () => {
      const response = { response: { formKey: 'someFormKey' } };
      const fromApiResponse = { response: {} };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getTaskByIdApiMock.mockReturnValue(cold('--a', { a: response } as any));
        getFormApiMock.mockReturnValue(cold('--a', { a: fromApiResponse as any }));
        const action$ = hot('-a', {
          a: { type: getTaskRequest.type },
        }) as any;
        const output$ = getFormByTaskIdEpic(action$);

        expectObservable(output$).toBe('-----(ab)', {
          a: {
            type: getTaskSuccess.type,
            payload: response.response,
          },
          b: {
            type: getFormSuccess.type,
            payload: {},
          },
        });
      });
    });
    it('should call getTaskError when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getTaskByIdApiMock.mockImplementation(() => {
          return throwError({ status: 500 });
        });
        const action$ = hot('-a', {
          a: { type: getTaskRequest.type },
        }) as any;
        const output$ = getFormByTaskIdEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getTaskError.type,
            payload: getCriticalErrorProps({
              serverResponse: { status: 500 } as AjaxError,
              i18n,
            }),
          },
        });
      });
    });
  });

  describe('getPendingTaskEpic', () => {
    it('should call success action', () => {
      const response = { response: [{ processInstanceId: 'processInstanceId', id: 'taskId' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getPendingTaskIdsListApiMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getPendingTaskRequest.type, payload: { processInstanceId: 'processInstanceId' } },
        }) as any;
        const output$ = getPendingTaskEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: getPendingTaskSuccess.type,
            payload: undefined,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':stepId', 'taskId').replace(':applicationId', 'processInstanceId'),
            },
          },
        });
      });
    });
    it('should call error action when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getPendingTaskIdsListApiMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getPendingTaskRequest.type, payload: { taskId: 'taskId' } },
        }) as any;
        const output$ = getPendingTaskEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getPendingTaskError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });
  describe('saveTaskEpic', () => {
    beforeEach(() => {
      notifyMock.mockImplementation((message) => ({ message } as any));
    });
    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        saveTaskMock.mockReturnValue(cold('--a', { a: {} as any }));

        const action$ = hot('-a', {
          a: {
            type: saveTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              data: {} as Record<string, unknown>,
            },
          },
        }) as any;

        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };

        const output$ = saveTaskEpic(action$, store$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: saveTaskSuccess.type,
            payload: {},
          },
          b: {
            message: i18n.t('domains:form.messages.dataSavedSuccessfully'),
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        saveTaskMock.mockImplementation(() => {
          return throwError(new AjaxError('some api error', {} as any, {} as any));
        });
        const action$ = hot('-a', {
          a: {
            type: saveTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: {},
              },
            },
          },
        }) as any;

        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };

        const output$ = saveTaskEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: saveTaskError.type,
            payload: tryAgainNotificationErrorProps(),
          },
        });
      });
    });
  });
});
