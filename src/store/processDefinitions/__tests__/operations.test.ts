import {
  vi, describe,
  it, expect,
  beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/processDefinition';
import * as formApi from 'api/formInteraction';

import { throwError } from 'rxjs';
import {
  processDefinitionFormNotFoundErrorProps,
  processDefinitionNotFoundErrorProps,
  processDefinitionForbiddenErrorProps,
} from 'constants/errorProps';
import { ERROR_TYPE } from '#shared/types/common';
import { AjaxError } from 'rxjs/ajax';
import { getCriticalErrorProps } from '#shared/utils/apiHelpers';
import i18n from 'localization';
import { createApplicationRequest } from 'store/applications/slice';
import {
  getProcessDefinitionsRequest,
  getProcessDefinitionsSuccess,
  getProcessDefinitionsError,
  getProcessDefinitionFormRequest,
  getProcessDefinitionSuccess,
  getProcessDefinitionFormSuccess,
  getProcessDefinitionError,
  getProcessDefinitionFormError,
} from '../slice';
import {
  getFormByProcessDefinitionKeyEpic,
  getProcessDefinitionsEpic,
} from '../operations';

vi.mock('api/processDefinition', () => {
  return {
    getProcessListDefinitions: vi.fn(),
    getProcessDefinitionByKey: vi.fn(),
  };
});

vi.mock('api/taskManagement', () => {
  return {
    getPendingTaskIdsList: vi.fn(),
  };
});
vi.mock('api/formInteraction', () => {
  return {
    getForm: vi.fn(),
  };
});

vi.mock('../selectors', () => {
  return {
    selectProcessDefinitionForm: () => {},
  };
});

const getProcessListDefinitionsMock = vi.mocked(api.getProcessListDefinitions);
const getProcessDefinitionByKeyApiMock = vi.mocked(api.getProcessDefinitionByKey);
const getFormApiMock = vi.mocked(formApi.getForm);
let testScheduler: TestScheduler;

describe('processDefinitions operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getProcessDefinitionsEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessDefinitionsSuccess.type,
            payload: [],
          },
        });
      });
    });
    it('should call error action when api error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListDefinitionsMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionsError.type,
            payload: getCriticalErrorProps({
              serverResponse: { status: 500 } as AjaxError,
              i18n,
            }),
          },
        });
      });
    });
  });
  describe('getProcessDefinitionsEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessDefinitionsSuccess.type,
            payload: [],
          },
        });
      });
    });
    it('should call error action when api error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListDefinitionsMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionsError.type,
            payload: getCriticalErrorProps({
              serverResponse: { status: 500 } as AjaxError,
              i18n,
            }),
          },
        });
      });
    });
  });
  describe('getFormByProcessDefinitionKeyEpic', () => {
    it('should call success action', () => {
      const processResponse = { response: { formKey: 'superFormKey' } };
      const formResponse = { response: { components: ['someComponents'] } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockReturnValue(
          cold('--a', { a: processResponse as any }),
        );
        getFormApiMock.mockReturnValue(cold('--b', { b: formResponse as any }));
        const action$ = hot('-a', {
          a: {
            type: getProcessDefinitionFormRequest.type,
            payload: 'superProcessId',
          },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-----(ab)', {
          a: {
            type: getProcessDefinitionSuccess.type,
            payload: processResponse.response,
          },
          b: {
            type: getProcessDefinitionFormSuccess.type,
            payload: formResponse.response,
          },
        });
      });
    });
    it('should dispatch createApplicationRequest without data when formKey is missing', () => {
      const processResponse = { response: { formKey: '' } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockReturnValue(
          cold('--a', { a: processResponse as any }),
        );
        const action$ = hot('-a', {
          a: {
            type: getProcessDefinitionFormRequest.type,
            payload: 'superProcessId',
          },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: createApplicationRequest.type,
            payload: { serviceId: 'superProcessId' },
          },
        });
      });
    });
    it('should call error action when api error with status 404 occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockImplementation(() => {
          return throwError({ status: 404 });
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionError.type,
            payload: processDefinitionNotFoundErrorProps(),
          },
        });
      });
    });
    it('should call form not found error action when form api error with status 404 occurs', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        const processResponse = { response: { formKey: 'superFormKey' } };
        getProcessDefinitionByKeyApiMock.mockReturnValue(
          cold('--a', { a: processResponse as any }),
        );

        getFormApiMock.mockImplementation(() => {
          return throwError({ status: 404 });
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessDefinitionFormError.type,
            payload: processDefinitionFormNotFoundErrorProps(),
          },
        });
      });
    });
    it('should call error action when api error thin non 404 status occurs', () => {
      testScheduler = new TestScheduler((actual, expected) => {
        expect(actual).toMatchObject(expected);
      });

      testScheduler.run(({ hot, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockImplementation(() => {
          return throwError({});
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionError.type,
            payload: { type: ERROR_TYPE.CRITICAL },
          },
        });
      });
    });
    it('should call error action when api error with status 403 occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockImplementation(() => {
          return throwError({ status: 403 });
        });

        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionError.type,
            payload: processDefinitionForbiddenErrorProps(),
          },
        });
      });
    });
  });
});
