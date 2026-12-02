import {
  vi, describe,
  it, expect,
  beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as processDefinitionApi from 'api/processDefinition';
import * as processInstanceApi from 'api/processInstance';
import { throwError } from 'rxjs';
import {
  defaultCriticalErrorProps,
} from '#shared/constants/errorProps';
import { ROUTES, TAB_ROUTES } from 'constants/routes';
import {
  getProcessDefinitionsError,
} from 'store/processDefinitions';
import { getPendingTaskRequest } from 'store/userTask';
import { getProcessInstancesError } from 'store/processInstances';
import { createApplicationRequest } from 'store/applications';
import { BROWSER_PUSH_ACTION_TYPE } from '#shared/utils/common';
import {
  onboardingProcessRequest,
  onboardingProcessRequestSuccess,
  onboardingProcessRequestError,
} from '../slice';
import { onboardingProcessEpic } from '../operations';

vi.mock('api/processDefinition', () => {
  return {
    getProcessListDefinitions: vi.fn(),
  };
});

vi.mock('api/processInstance', () => {
  return {
    getProcessInstancesList: vi.fn(),
  };
});

const getProcessListDefinitionsMock = vi.mocked(processDefinitionApi.getProcessListDefinitions);
const getProcessInstancesListMock = vi.mocked(processInstanceApi.getProcessInstancesList);

let testScheduler: TestScheduler;

describe('onboarding operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('onboardingProcessEpic', () => {
    it('should navigate to ROUTES.PROCESS_INSTANCE_LIST', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: onboardingProcessRequestSuccess.type,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.PROCESS_INSTANCE_LIST,
            },
          },
        });
      });
    });
    it('should navigate to TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE', () => {
      const response = { response: [{ id: 'id' }] };
      const responseProcessInstance = {
        response: [{ id: 'id' }, { id: 'id2' }],
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getProcessInstancesListMock.mockReturnValue(
          cold('a', { a: responseProcessInstance as any }),
        );

        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: onboardingProcessRequestSuccess.type,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE,
            },
          },
        });
      });
    });
    it('should dispatch action getPendingTaskRequest', () => {
      const response = { response: [{ processInstanceId: 'processInstanceId' }] };
      const responseProcessInstance = { response: [{ processInstanceId: 'processInstanceId' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getProcessInstancesListMock.mockReturnValue(
          cold('a', { a: responseProcessInstance as any }),
        );

        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: getPendingTaskRequest.type,
            payload: { processInstanceId: 'processInstanceId' },
          },
          b: {
            type: onboardingProcessRequestSuccess.type,
          },
        });
      });
    });

    it('should dispatch action startProcessRequest', () => {
      const response = { response: [{ key: 'key' }] };
      const responseProcessInstance = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getProcessInstancesListMock.mockReturnValue(
          cold('a', { a: responseProcessInstance as any }),
        );

        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: createApplicationRequest.type,
            payload: { serviceId: 'key' },
          },
          b: {
            type: onboardingProcessRequestSuccess.type,
          },
        });
      });
    });

    it('should navigate to ROUTES.PROCESS_START_FORM', () => {
      const response = { response: [{ key: 'key', formKey: 'formKey' }] };
      const responseProcessInstance = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getProcessInstancesListMock.mockReturnValue(
          cold('a', { a: responseProcessInstance as any }),
        );

        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: onboardingProcessRequestSuccess.type,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.PROCESS_START_FORM.replace(':processDefinitionKey', 'key'),
            },
          },
        });
      });
    });

    it('should dispatch action getProcessDefinitionsError', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListDefinitionsMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });

        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('-(ab)', {
          a: {
            type: getProcessDefinitionsError.type,
            payload: defaultCriticalErrorProps,
          },
          b: {
            type: onboardingProcessRequestError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });

    it('should dispatch action processInstancesError', () => {
      const response = { response: [{ id: 'id' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getProcessInstancesListMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });

        const action$ = hot('-a', {
          a: { type: onboardingProcessRequest.type },
        }) as any;
        const output$ = onboardingProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: getProcessInstancesError.type,
            payload: defaultCriticalErrorProps,
          },
          b: {
            type: onboardingProcessRequestError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });
  });
});
