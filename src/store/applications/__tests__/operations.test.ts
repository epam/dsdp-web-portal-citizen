import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { throwError, take } from 'rxjs';
import { AjaxError } from 'rxjs/ajax';

import * as api from 'api/serviceManagement';
import * as formApi from 'api/formInteraction';
import * as documentsApi from 'api/documentsManagement';
import * as webComponentsUtils from '#web-components/utils';
import { ApplicationStatus, ApplicationStepType } from 'api/serviceManagement/types';
import type { ApplicationResponse, ApplicationStepDetails } from 'api/serviceManagement';

import { ROUTES, TAB_ROUTES } from 'constants/routes';
import { formNotFoundErrorProps, tryAgainNotificationErrorProps } from 'constants/errorProps';
import { BROWSER_PUSH_ACTION_TYPE } from '#shared/utils/common';

import { ERROR_TYPE } from '#shared/types/common';
import {
  createApplicationRequest,
  createApplicationSuccess,
  createApplicationError,
  submitApplicationStepRequest,
  submitApplicationStepSuccess,
  submitApplicationStepError,
  getApplicationStepStatusRequest,
  getApplicationStepStatusSuccess,
  getApplicationStepStatusError,
  getApplicationStepStatusClean,
  processNextApplicationStepRequest,
  processNextApplicationStepError,
} from '../slice';
import {
  createApplicationEpic,
  submitApplicationStepEpic,
  getApplicationStepStatusEpic,
  pollSignStatusEpic,
  processNextApplicationStepEpic,
  NEXT_STEP_POLL_INTERVAL,
  NEXT_STEP_MAX_POLL_ATTEMPTS,
} from '../operations';

vi.mock('api/serviceManagement', async (importOriginal) => {
  const actual = await importOriginal<typeof import('api/serviceManagement')>();
  return {
    ...actual,
    createApplication: vi.fn(),
    submitApplicationStep: vi.fn(),
    submitApplicationStepWithSign: vi.fn(),
    getApplicationStepStatus: vi.fn(),
    getApplicationDetails: vi.fn(),
  };
});

vi.mock('api/formInteraction', () => ({
  getForm: vi.fn(),
}));

vi.mock('api/documentsManagement', () => ({
  getFilesMetadata: vi.fn(),
}));

vi.mock('#web-components/components/Form/utils', () => ({
  prepareFileSubmission: vi.fn((_components, data) => data),
}));

vi.mock('#web-components/utils', () => ({
  getFileIdsWithoutMetadata: vi.fn(() => []),
  fillFilesMetadata: vi.fn((_metadata, data) => data),
}));

vi.mock('store/userTask', () => ({
  selectUserTaskForm: vi.fn(() => ({ components: [] })),
  getFormSuccess: vi.fn((form) => ({ type: 'userTask/getFormSuccess', payload: form })),
  getTaskClean: vi.fn(() => ({ type: 'userTask/getTaskClean' })),
}));

vi.mock('store/processDefinitions', () => ({
  selectProcessDefinitionForm: vi.fn(() => ({ components: [] })),
}));

const createApplicationApiMock = vi.mocked(api.createApplication);
const submitApplicationStepApiMock = vi.mocked(api.submitApplicationStep);
const submitApplicationStepWithSignApiMock = vi.mocked(api.submitApplicationStepWithSign);
const getApplicationStepStatusApiMock = vi.mocked(api.getApplicationStepStatus);
const getApplicationDetailsApiMock = vi.mocked(api.getApplicationDetails);
const getFormApiMock = vi.mocked(formApi.getForm);
const getFilesMetadataApiMock = vi.mocked(documentsApi.getFilesMetadata);
const getFileIdsWithoutMetadataMock = vi.mocked(webComponentsUtils.getFileIdsWithoutMetadata);
const fillFilesMetadataMock = vi.mocked(webComponentsUtils.fillFilesMetadata);

let testScheduler: TestScheduler;

describe('Applications Store operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('createApplicationEpic', () => {
    const mockApplicationCompleted: ApplicationResponse = {
      application: {
        id: 'app-123',
        status: ApplicationStatus.completed,
        steps: [],
      },
    };

    const mockApplicationInProgress: ApplicationResponse = {
      application: {
        id: 'app-456',
        status: ApplicationStatus.inProgress,
        steps: [
          {
            id: 'step-1',
            type: ApplicationStepType.formSubmission,
            status: api.ApplicationStepStatus.pending,
          },
          {
            id: 'step-2',
            type: ApplicationStepType.asanSign,
            status: api.ApplicationStepStatus.pending,
          },
        ],
      },
    };

    it('should redirect to PROCESS_INSTANCE_LIST_ENDED when application status is completed', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        createApplicationApiMock.mockReturnValue(
          cold('--a', { a: { response: mockApplicationCompleted } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-123',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
              options: {
                state: { forceLeave: true },
              },
            },
          },
          b: {
            type: createApplicationSuccess.type,
            payload: mockApplicationCompleted.application,
          },
        });
      });
    });

    it('should redirect to next step when application status is in_progress', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        createApplicationApiMock.mockReturnValue(
          cold('--a', { a: { response: mockApplicationInProgress } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-456',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':stepId', 'step-1').replace(':applicationId', 'app-456'),
              options: {
                state: { forceLeave: true },
              },
            },
          },
          b: {
            type: createApplicationSuccess.type,
            payload: mockApplicationInProgress.application,
          },
        });
      });
    });

    it('should redirect to PROCESS_INSTANCE_LIST_ACTIVE when application has no pending steps', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        const mockApplicationNoPendingSteps: ApplicationResponse = {
          application: {
            id: 'app-789',
            status: ApplicationStatus.inProgress,
            steps: [
              {
                id: 'step-1',
                type: ApplicationStepType.formSubmission,
                status: api.ApplicationStepStatus.success,
              },
            ],
          },
        };

        createApplicationApiMock.mockReturnValue(
          cold('--a', { a: { response: mockApplicationNoPendingSteps } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-789',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE,
              options: {
                state: { forceLeave: true },
              },
            },
          },
          b: {
            type: createApplicationSuccess.type,
            payload: mockApplicationNoPendingSteps.application,
          },
        });
      });
    });

    it('should handle validation error (422)', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        createApplicationApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 422,
            response: {
              traceId: 'trace-123',
              details: {
                errors: [
                  {
                    field: 'field1',
                    message: 'Validation failed',
                    value: 'invalid',
                  },
                ],
              },
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-123',
              data: { field1: 'invalid' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: createApplicationError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                message: expect.any(String),
              }),
            ]),
          },
        });
      });
    });

    it('should handle conflict error (409)', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        createApplicationApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 409,
            response: {
              traceId: 'trace-123',
              code: 'CONFLICT',
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-123',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: createApplicationError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                message: 'errors:notification.conflict.message',
                type: 'NOTIFICATION',
              }),
            ]),
          },
        });
      });
    });

    it('should handle permission error (403)', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        createApplicationApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 403,
            response: {
              traceId: 'trace-123',
              code: 'FORBIDDEN',
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-123',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: createApplicationError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                message: 'errors:notification.permission.message',
                type: 'NOTIFICATION',
              }),
            ]),
          },
        });
      });
    });

    it('should handle generic error with tryAgainNotificationErrorProps', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        createApplicationApiMock.mockImplementation(() => {
          return throwError(() => ({ status: 500, response: {} } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: createApplicationRequest.type,
            payload: {
              serviceId: 'service-123',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { processDefinitions: { form: { components: [] } } };

        const output$ = createApplicationEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: createApplicationError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
        });
      });
    });
  });

  describe('submitApplicationStepEpic', () => {
    const mockApplicationAfterSubmit: ApplicationResponse = {
      application: {
        id: 'app-789',
        status: ApplicationStatus.inProgress,
        steps: [
          {
            id: 'step-2',
            type: ApplicationStepType.asanSign,
            status: api.ApplicationStepStatus.pending,
          },
        ],
      },
    };

    it('should call submitApplicationStepSuccess when step submission succeeds', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        submitApplicationStepApiMock.mockReturnValue(
          cold('--a', { a: { response: mockApplicationAfterSubmit } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-789',
              stepId: 'step-1',
              data: { signature: 'signed-data' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('---(abc)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':stepId', 'step-2').replace(':applicationId', 'app-789'),
              options: {
                state: { forceLeave: true },
              },
            },
          },
          b: {
            type: 'userTask/getTaskClean',
          },
          c: {
            type: submitApplicationStepSuccess.type,
            payload: mockApplicationAfterSubmit.application,
          },
        });
      });
    });

    it('should submit step with signature when signature is provided', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        submitApplicationStepWithSignApiMock.mockReturnValue(
          cold('--a', { a: { response: mockApplicationAfterSubmit } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-789',
              stepId: 'step-1',
              data: { field: 'value' },
              signature: 'signed-data',
            },
          },
        }) as any;
        const state$ = hot('-a', { a: {} }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('---(abc)', {
          a: expect.objectContaining({ type: BROWSER_PUSH_ACTION_TYPE }),
          b: { type: 'userTask/getTaskClean' },
          c: {
            type: submitApplicationStepSuccess.type,
            payload: mockApplicationAfterSubmit.application,
          },
        });
      });

      expect(submitApplicationStepWithSignApiMock).toHaveBeenCalledWith(
        'app-789',
        'step-1',
        expect.anything(),
        'signed-data',
      );
      expect(submitApplicationStepApiMock).not.toHaveBeenCalled();
    });

    it('should redirect to PROCESS_INSTANCE_LIST_ACTIVE when no pending steps remain after submission', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        const mockApplicationNoPending: ApplicationResponse = {
          application: {
            id: 'app-888',
            status: ApplicationStatus.inProgress,
            steps: [
              {
                id: 'step-1',
                type: ApplicationStepType.formSubmission,
                status: api.ApplicationStepStatus.success,
              },
            ],
          },
        };

        submitApplicationStepApiMock.mockReturnValue(
          cold('--a', { a: { response: mockApplicationNoPending } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-888',
              stepId: 'step-1',
              data: { field: 'value' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('---(abc)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE,
              options: {
                state: { forceLeave: true },
              },
            },
          },
          b: {
            type: 'userTask/getTaskClean',
          },
          c: {
            type: submitApplicationStepSuccess.type,
            payload: mockApplicationNoPending.application,
          },
        });
      });
    });

    it('should handle validation error (422) on step submission', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        submitApplicationStepApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 422,
            response: {
              traceId: 'trace-456',
              details: {
                errors: [
                  {
                    field: 'signature',
                    message: 'Invalid signature',
                    value: 'invalid-sig',
                  },
                ],
              },
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-789',
              stepId: 'step-1',
              data: { signature: 'invalid-sig' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: submitApplicationStepError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                message: expect.any(String),
              }),
            ]),
          },
        });
      });
    });

    it('should handle conflict error (409) on step submission', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        submitApplicationStepApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 409,
            response: {
              traceId: 'trace-789',
              code: 'CONFLICT',
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-789',
              stepId: 'step-1',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: submitApplicationStepError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                message: 'errors:notification.conflict.message',
                type: 'NOTIFICATION',
              }),
            ]),
          },
        });
      });
    });

    it('should handle permission error (403) on step submission', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        submitApplicationStepApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 403,
            response: {
              traceId: 'trace-403',
              code: 'FORBIDDEN',
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-789',
              stepId: 'step-1',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: submitApplicationStepError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                message: 'errors:notification.permission.message',
                type: 'NOTIFICATION',
              }),
            ]),
          },
        });
      });
    });

    it('should handle generic error on step submission', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        submitApplicationStepApiMock.mockImplementation(() => {
          return throwError(() => ({ status: 500, response: {} } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: submitApplicationStepRequest.type,
            payload: {
              applicationId: 'app-789',
              stepId: 'step-1',
              data: { field1: 'value1' },
            },
          },
        }) as any;

        const state$ = hot('-a', {
          a: {},
        }) as any;
        state$.value = { userTask: { form: { components: [] } } };

        const output$ = submitApplicationStepEpic(action$, state$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: submitApplicationStepError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
        });
      });
    });
  });

  describe('getApplicationStepStatusEpic', () => {
    const mockFormSubmissionStep: ApplicationStepDetails = {
      title: 'Fill Application Form',
      id: 'step-1',
      type: ApplicationStepType.formSubmission,
      status: api.ApplicationStepStatus.pending,
      form: {
        key: 'application-form',
        evalContext: { userId: '123' },
        data: { name: 'John Doe' },
      },
    };

    const mockSignStep: ApplicationStepDetails = {
      title: 'Sign Document',
      id: 'step-2',
      type: ApplicationStepType.asanSign,
      status: api.ApplicationStepStatus.pending,
      details: {
        verification_code: 123456,
        ttl: 0,
      },
    };

    // Step must be emitted before the form: Formio reads evalContext only when the form instance is
    // created (when components first arrive), otherwise formVariables stay null in form scripts.
    it('should call getApplicationStepStatusSuccess and fetch form when fetching form submission step succeeds', () => {
      const mockForm = {
        key: 'application-form',
        components: [],
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStep } }) as any,
        );

        getFormApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockForm } }) as any,
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-----(ba)', {
          a: {
            type: 'userTask/getFormSuccess',
            payload: mockForm,
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: { step: mockFormSubmissionStep, applicationId: 'app-123' },
          },
        });
      });
    });

    it('should call getApplicationStepStatusSuccess when fetching sign step succeeds', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a', { a: { response: mockSignStep } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-2',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: { step: mockSignStep, applicationId: 'app-123' },
          },
        });
      });
    });

    it('should call getApplicationStepStatusError when fetching step status fails', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getApplicationStepStatusApiMock.mockImplementation(() => {
          return throwError(() => new Error('Failed to fetch step status'));
        });

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getApplicationStepStatusError.type,
            payload: [{
              type: ERROR_TYPE.CRITICAL,
              isSystemError: true,
              componentProps: {
                title: 'components:errorLayout.errorTitle',
                description: 'components:errorLayout.reloadPageAndContactAdministrator',
                hasRefreshBtn: true,
              },
              traceId: undefined,
            }],
          },
        });
      });
    });

    it('should call getApplicationStepStatusError when API returns error', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getApplicationStepStatusApiMock.mockImplementation(() => {
          return throwError(() => ({ status: 404, response: {} } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'non-existent-step',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getApplicationStepStatusError.type,
            payload: [{
              type: ERROR_TYPE.CRITICAL,
              isSystemError: true,
              componentProps: {
                title: 'components:errorLayout.errorTitle',
                description: 'components:errorLayout.reloadPageAndContactAdministrator',
                hasRefreshBtn: true,
              },
              traceId: undefined,
            }],
          },
        });
      });
    });

    it('should call getApplicationStepStatusSuccess and fetch form when fetching signatureUpload step succeeds', () => {
      const mockSignatureUploadStep: ApplicationStepDetails = {
        title: 'Upload Signature',
        id: 'step-3',
        type: ApplicationStepType.signatureUpload,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: 'signature-upload-form',
          evalContext: { userId: '456' },
          data: { documentId: 'doc-789' },
        },
      };

      const mockForm = {
        key: 'signature-upload-form',
        components: [],
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSignatureUploadStep } }) as any,
        );

        getFormApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockForm } }) as any,
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-3',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-----(ba)', {
          a: {
            type: 'userTask/getFormSuccess',
            payload: mockForm,
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: { step: mockSignatureUploadStep, applicationId: 'app-123' },
          },
        });
      });
    });

    it('should send form request even when formKey is null', () => {
      const mockFormSubmissionStepWithNullKey: ApplicationStepDetails = {
        title: 'Fill Application Form',
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: null as any,
          evalContext: { userId: '123' },
          data: { name: 'John Doe' },
        },
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStepWithNullKey } }) as any,
        );

        getFormApiMock.mockReturnValue(
          cold('--a|', { a: { response: { key: '', components: [] } } }) as any,
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-----(ba)', {
          a: {
            type: 'userTask/getFormSuccess',
            payload: { key: '', components: [] },
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: { step: mockFormSubmissionStepWithNullKey, applicationId: 'app-123' },
          },
        });
      });

      // Verify that getForm was called with empty string when key is null
      expect(getFormApiMock).toHaveBeenCalledWith('');
    });

    it('should send form request even when formKey is empty string', () => {
      const mockFormSubmissionStepWithEmptyKey: ApplicationStepDetails = {
        title: 'Fill Application Form',
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: '',
          evalContext: { userId: '123' },
          data: { name: 'John Doe' },
        },
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStepWithEmptyKey } }) as any,
        );

        getFormApiMock.mockReturnValue(
          cold('--a|', { a: { response: { key: '', components: [] } } }) as any,
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-----(ba)', {
          a: {
            type: 'userTask/getFormSuccess',
            payload: { key: '', components: [] },
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: { step: mockFormSubmissionStepWithEmptyKey, applicationId: 'app-123' },
          },
        });
      });

      // Verify that getForm was called with empty string
      expect(getFormApiMock).toHaveBeenCalledWith('');
    });

    it('should dispatch error when form is not found (404)', () => {
      const mockFormSubmissionStepWithInvalidKey: ApplicationStepDetails = {
        title: 'Fill Application Form',
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: 'non-existent-form',
          evalContext: { userId: '123' },
          data: { name: 'John Doe' },
        },
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStepWithInvalidKey } }) as any,
        );

        getFormApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 404,
            response: {
              traceId: 'trace-456',
              code: 'FORM_NOT_FOUND',
              message: 'Form not found',
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getApplicationStepStatusError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                traceId: 'trace-456',
                ...formNotFoundErrorProps(),
              }),
            ]),
          },
        });
      });
    });

    it('should dispatch error when form request fails with empty formKey', () => {
      const mockFormSubmissionStepWithNullKey: ApplicationStepDetails = {
        title: 'Fill Application Form',
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: null as any,
          evalContext: { userId: '123' },
          data: { name: 'John Doe' },
        },
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStepWithNullKey } }) as any,
        );

        getFormApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 404,
            response: {
              traceId: 'trace-789',
              code: 'FORM_NOT_FOUND',
              message: 'Form key cannot be empty',
            },
          } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getApplicationStepStatusError.type,
            payload: expect.arrayContaining([
              expect.objectContaining({
                traceId: 'trace-789',
                ...formNotFoundErrorProps(),
              }),
            ]),
          },
        });
      });
    });
  });

  describe('pollSignStatusEpic', () => {
    const mockSignStepSuccess: ApplicationStepDetails = {
      title: 'Sign Document',
      id: 'step-2',
      type: ApplicationStepType.asanSign,
      status: api.ApplicationStepStatus.success,
      details: {
        verification_code: 123456,
        ttl: 300,
      },
    };

    const mockCompletedApplication: ApplicationResponse = {
      application: {
        id: 'app-123',
        status: ApplicationStatus.completed,
        steps: [],
      },
    };

    it('should start polling when asanSign step status is pending', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 4, // Short TTL to limit polling attempts
          },
        };

        // Poll returns success
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSignStepSuccess } as any }),
        );

        getApplicationDetailsApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockCompletedApplication } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2)); // Take only first 2 actions

        // First poll at 2000ms, response at 2002ms, getApplicationDetails at 2004ms
        expectObservable(output$).toBe('2005ms (ab|)', {
          a: expect.objectContaining({
            type: 'reapop/upsertNotification',
            payload: expect.objectContaining({
              message: 'signWidget.signSuccessNotification',
              status: 'success',
            }),
          }),
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
              options: {
                state: { forceLeave: true },
              },
            },
          },
        });
      });
    });

    it('should start polling when simaSign step status is pending', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSimaSignStepPending: ApplicationStepDetails = {
          title: 'Sima Sign Document',
          id: 'step-3',
          type: ApplicationStepType.simaSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            url: 'https://sima.example.com/verify/123',
            ttl: 4, // Short TTL
          },
        };

        const mockSimaSignStepSuccess: ApplicationStepDetails = {
          title: 'Sima Sign Document',
          id: 'step-3',
          type: ApplicationStepType.simaSign,
          status: api.ApplicationStepStatus.success,
          details: {
            url: 'https://sima.example.com/verify/123',
            ttl: 4,
          },
        };

        // Poll returns success
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSimaSignStepSuccess } as any }),
        );

        getApplicationDetailsApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockCompletedApplication } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSimaSignStepPending,
              applicationId: 'app-456',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2));

        expectObservable(output$).toBe('2005ms (ab|)', {
          a: expect.objectContaining({
            type: 'reapop/upsertNotification',
            payload: expect.objectContaining({
              message: 'signWidget.signSuccessNotification',
              status: 'success',
            }),
          }),
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
              options: {
                state: { forceLeave: true },
              },
            },
          },
        });
      });
    });

    it('should not start polling when sign step status is success', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepSuccess,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$);

        expectObservable(output$).toBe('-');
      });
    });

    it('should not start polling when step type is not sign', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        const mockFormStep: ApplicationStepDetails = {
          title: 'Fill Form',
          id: 'step-1',
          type: ApplicationStepType.formSubmission,
          status: api.ApplicationStepStatus.pending,
          form: {
            key: 'test-form',
            evalContext: {},
            data: {},
          },
        };

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockFormStep,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$);

        expectObservable(output$).toBe('-');
      });
    });

    it('should handle polling error', () => {
      testScheduler.run((helpers) => {
        const {
          hot, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 4, // Short TTL to limit attempts
          },
        };

        getApplicationStepStatusApiMock.mockImplementation(() => {
          return throwError(() => ({ status: 500, response: {} } as AjaxError));
        });

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2));

        // First error at 2001ms (interval + immediate error), second at 4001ms
        expectObservable(output$).toBe('2001ms a 1999ms (b|)', {
          a: {
            type: getApplicationStepStatusError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
          b: {
            type: getApplicationStepStatusError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
        });
      });
    });

    it('should stop polling when getApplicationStepStatusClean is dispatched', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 300,
          },
        };

        // Mock always returns pending to simulate ongoing polling
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSignStepPending } as any }),
        );

        // Action stream with cleanup action dispatched during polling
        const action$ = hot('-a---b', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
          b: {
            type: getApplicationStepStatusClean.type,
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$);

        // Polling should stop when getApplicationStepStatusClean is dispatched
        // No actions should be emitted after cleanup action
        expectObservable(output$).toBe('-----');
      });
    });

    it('should stop polling when getApplicationStepStatusRequest is dispatched for different step', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 300,
          },
        };

        // Mock always returns pending to simulate ongoing polling
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSignStepPending } as any }),
        );

        // Action stream with request for different step dispatched during polling
        const action$ = hot('-a---b', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
          b: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-3',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$);

        // Polling should stop when getApplicationStepStatusRequest is dispatched
        expectObservable(output$).toBe('-----');
      });
    });

    it('should cancel previous polling and start new polling when new sign step arrives (switchMap behavior)', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStep1Pending: ApplicationStepDetails = {
          title: 'Sign Document 1',
          id: 'step-1',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 111111,
            ttl: 4, // Short TTL
          },
        };

        const mockSignStep2Pending: ApplicationStepDetails = {
          title: 'Sign Document 2',
          id: 'step-2',
          type: ApplicationStepType.simaSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            url: 'https://sima.example.com/verify/456',
            ttl: 4,
          },
        };

        const mockSignStep2Success: ApplicationStepDetails = {
          title: 'Sign Document 2',
          id: 'step-2',
          type: ApplicationStepType.simaSign,
          status: api.ApplicationStepStatus.success,
          details: {
            url: 'https://sima.example.com/verify/456',
            ttl: 4,
          },
        };

        // Mock returns step2 success immediately (for step-2 only)
        getApplicationStepStatusApiMock.mockImplementation((_appId, stepId) => {
          if (stepId === 'step-2') {
            return cold('--a|', { a: { response: mockSignStep2Success } as any });
          }
          return cold('--a|', { a: { response: mockSignStep1Pending } as any });
        });

        getApplicationDetailsApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockCompletedApplication } as any }),
        );

        // First sign step arrives, then second arrives at 1500ms (before first poll completes)
        const action$ = hot('-a 1499ms b', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStep1Pending,
              applicationId: 'app-123',
            },
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStep2Pending,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2));

        // switchMap cancels first polling when action b arrives at 1500ms
        // Second polling starts at 1500ms + 2000ms interval = 3500ms
        // API takes 2ms, getApplicationDetails 2ms, emission at 3505ms
        expectObservable(output$).toBe('3505ms (ab|)', {
          a: expect.objectContaining({
            type: 'reapop/upsertNotification',
            payload: expect.objectContaining({
              message: 'signWidget.signSuccessNotification',
              status: 'success',
            }),
          }),
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
              options: {
                state: { forceLeave: true },
              },
            },
          },
        });
      });
    });

    it('should handle rejected sign step', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 4, // Short TTL
          },
        };

        const mockSignStepRejected: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.rejected,
          details: {
            verification_code: 123456,
            ttl: 4,
          },
        };

        const mockApplicationWithNextStep: ApplicationResponse = {
          application: {
            id: 'app-123',
            status: ApplicationStatus.inProgress,
            steps: [
              {
                id: 'step-3',
                type: ApplicationStepType.formSubmission,
                status: api.ApplicationStepStatus.pending,
              },
            ],
          },
        };

        // Poll returns rejected status
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSignStepRejected } as any }),
        );

        getApplicationDetailsApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockApplicationWithNextStep } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2));

        // Should emit warning notification and navigate to next step
        expectObservable(output$).toBe('2005ms (ab|)', {
          a: expect.objectContaining({
            type: 'reapop/upsertNotification',
            payload: expect.objectContaining({
              message: 'signWidget.signRejectedNotification',
              status: 'warning',
              title: 'signWidget.signRejectedNotificationTitle',
            }),
          }),
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':stepId', 'step-3').replace(':applicationId', 'app-123'),
              options: {
                state: { forceLeave: true },
              },
            },
          },
        });
      });
    });

    it('should handle max waiting time reached', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 4, // 4 seconds TTL = 2 attempts max
          },
        };

        // Mock always returns pending
        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockSignStepPending } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2));

        // After 2 attempts (2000ms + 2000ms = 4000ms), should show max waiting time notification
        expectObservable(output$).toBe('4003ms (ab|)', {
          a: expect.objectContaining({
            type: 'reapop/upsertNotification',
            payload: expect.objectContaining({
              message: 'signWidget.maxWaitingTimeReached',
              status: 'warning',
              title: 'signWidget.maxWaitingTimeReachedTitle',
            }),
          }),
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE,
              options: {
                state: { forceLeave: true },
              },
            },
          },
        });
      });
    });

    it('should handle expired sign task (404 error)', () => {
      testScheduler.run((helpers) => {
        const {
          hot, cold, expectObservable,
        } = helpers;
        const mockSignStepPending: ApplicationStepDetails = {
          title: 'Sign Document',
          id: 'step-2',
          type: ApplicationStepType.asanSign,
          status: api.ApplicationStepStatus.pending,
          details: {
            verification_code: 123456,
            ttl: 4, // Short TTL
          },
        };

        const mockApplicationWithNextStep: ApplicationResponse = {
          application: {
            id: 'app-123',
            status: ApplicationStatus.inProgress,
            steps: [
              {
                id: 'step-3',
                type: ApplicationStepType.formSubmission,
                status: api.ApplicationStepStatus.pending,
              },
            ],
          },
        };

        // Poll returns 404 error (task expired)
        getApplicationStepStatusApiMock.mockImplementation(() => {
          return throwError(() => ({
            status: 404,
            response: {
              traceId: 'trace-404',
              code: 'NOT_FOUND',
              message: 'Task not found',
            },
          } as AjaxError));
        });

        getApplicationDetailsApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockApplicationWithNextStep } as any }),
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: mockSignStepPending,
              applicationId: 'app-123',
            },
          },
        }) as any;

        const output$ = pollSignStatusEpic(action$).pipe(take(2));

        // Should emit warning notification and navigate to next step
        // Error thrown immediately, then getApplicationDetails takes 2ms
        expectObservable(output$).toBe('2003ms (ab|)', {
          a: expect.objectContaining({
            type: 'reapop/upsertNotification',
            payload: expect.objectContaining({
              message: 'signWidget.signExpiredNotificationMessage',
              status: 'warning',
              title: 'signWidget.signExpiredNotificationTitle',
            }),
          }),
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':stepId', 'step-3').replace(':applicationId', 'app-123'),
              options: {
                state: { forceLeave: true },
              },
            },
          },
        });
      });
    });
  });

  describe('getApplicationStepStatusEpic - file metadata processing', () => {
    it('should fetch and fill file metadata when files exist without metadata', () => {
      const mockFormSubmissionStep: ApplicationStepDetails = {
        title: 'Fill Application Form',
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: 'application-form',
          evalContext: { userId: '123' },
          data: {
            documents: [
              { id: 'file-1', name: 'doc1.pdf' },
              { id: 'file-2', name: 'doc2.pdf' },
            ],
          },
        },
      };

      const mockForm = {
        key: 'application-form',
        components: [],
      };

      const mockMetadata = [
        { id: 'file-1', metadata: { author: 'User 1' } },
        { id: 'file-2', metadata: { author: 'User 2' } },
      ];

      const mockFilledData = {
        documents: [
          { id: 'file-1', name: 'doc1.pdf', metadata: { author: 'User 1' } },
          { id: 'file-2', name: 'doc2.pdf', metadata: { author: 'User 2' } },
        ],
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        // Mock getFileIdsWithoutMetadata to return files needing metadata
        getFileIdsWithoutMetadataMock.mockReturnValue([
          { id: 'file-1' },
          { id: 'file-2' },
        ] as any);

        // Mock fillFilesMetadata to return filled data
        fillFilesMetadataMock.mockReturnValue(mockFilledData as any);

        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStep } }) as any,
        );

        getFormApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockForm } }) as any,
        );

        getFilesMetadataApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockMetadata } }) as any,
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-------(ba)', {
          a: {
            type: 'userTask/getFormSuccess',
            payload: mockForm,
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: {
              step: {
                ...mockFormSubmissionStep,
                form: {
                  ...mockFormSubmissionStep.form,
                  data: mockFilledData,
                },
              },
              applicationId: 'app-123',
            },
          },
        });
      });

      // Verify that getFilesMetadata was called with the files, application and step ids
      expect(getFilesMetadataApiMock).toHaveBeenCalledWith(
        [{ id: 'file-1' }, { id: 'file-2' }],
        'app-123',
        'step-1',
      );
    });

    it('should skip metadata fetch when no files need metadata', () => {
      const mockFormSubmissionStep: ApplicationStepDetails = {
        title: 'Fill Application Form',
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: api.ApplicationStepStatus.pending,
        form: {
          key: 'application-form',
          evalContext: { userId: '123' },
          data: { name: 'John Doe' },
        },
      };

      const mockForm = {
        key: 'application-form',
        components: [],
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        // Mock getFileIdsWithoutMetadata to return empty array
        getFileIdsWithoutMetadataMock.mockReturnValue([]);

        getApplicationStepStatusApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockFormSubmissionStep } }) as any,
        );

        getFormApiMock.mockReturnValue(
          cold('--a|', { a: { response: mockForm } }) as any,
        );

        const action$ = hot('-a', {
          a: {
            type: getApplicationStepStatusRequest.type,
            payload: {
              applicationId: 'app-123',
              stepId: 'step-1',
            },
          },
        }) as any;

        const output$ = getApplicationStepStatusEpic(action$);

        expectObservable(output$).toBe('-----(ba)', {
          a: {
            type: 'userTask/getFormSuccess',
            payload: mockForm,
          },
          b: {
            type: getApplicationStepStatusSuccess.type,
            payload: { step: mockFormSubmissionStep, applicationId: 'app-123' },
          },
        });
      });

      // Verify that getFilesMetadata was NOT called
      expect(getFilesMetadataApiMock).not.toHaveBeenCalled();
    });
  });

  describe('processNextApplicationStepEpic', () => {
    const requestAction = processNextApplicationStepRequest({ applicationId: 'app-123' });

    const buildApplication = (
      status: ApplicationStatus,
      steps: ApplicationResponse['application']['steps'],
    ) => ({ response: { application: { id: 'app-123', status, steps } } } as any);

    const paymentPending = {
      id: 'step-1', type: ApplicationStepType.payment, status: api.ApplicationStepStatus.pending,
    };
    const paymentSuccess = { ...paymentPending, status: api.ApplicationStepStatus.success };
    const nextStepPending = {
      id: 'step-2', type: ApplicationStepType.formSubmission, status: api.ApplicationStepStatus.pending,
    };

    const navigateTo = (path: string) => ({
      type: BROWSER_PUSH_ACTION_TYPE,
      payload: { path, options: { state: { forceLeave: true } } },
    });

    it('navigates immediately when application is already completed', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationDetailsApiMock.mockReturnValue(
          cold('a|', { a: buildApplication(ApplicationStatus.completed, [paymentSuccess]) }),
        );
        const action$ = hot('-a', { a: requestAction }) as any;

        expectObservable(processNextApplicationStepEpic(action$)).toBe('-a', {
          a: navigateTo(TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED),
        });
      });
    });

    it('keeps polling until the steps list changes, then navigates to the next step', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        const unchanged = cold('a|', { a: buildApplication(ApplicationStatus.inProgress, [paymentPending]) });
        const changed = cold('a|', {
          a: buildApplication(ApplicationStatus.inProgress, [paymentSuccess, nextStepPending]),
        });
        getApplicationDetailsApiMock
          .mockReturnValueOnce(unchanged)
          .mockReturnValueOnce(unchanged)
          .mockReturnValueOnce(changed);
        const action$ = hot('-a', { a: requestAction }) as any;

        expectObservable(processNextApplicationStepEpic(action$)).toBe(`- ${2 * NEXT_STEP_POLL_INTERVAL}ms a`, {
          a: navigateTo(ROUTES.USER_TASK.replace(':applicationId', 'app-123').replace(':stepId', 'step-2')),
        });
      });
      expect(getApplicationDetailsApiMock).toHaveBeenCalledTimes(3);
    });

    it('navigates to ended applications when application becomes completed while polling', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationDetailsApiMock
          .mockReturnValueOnce(cold('a|', { a: buildApplication(ApplicationStatus.inProgress, [paymentPending]) }))
          .mockReturnValueOnce(cold('a|', { a: buildApplication(ApplicationStatus.completed, [paymentPending]) }));
        const action$ = hot('-a', { a: requestAction }) as any;

        expectObservable(processNextApplicationStepEpic(action$)).toBe(`- ${NEXT_STEP_POLL_INTERVAL}ms a`, {
          a: navigateTo(TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED),
        });
      });
    });

    it('navigates to active applications when nothing changes within max attempts', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationDetailsApiMock.mockReturnValue(
          cold('a|', { a: buildApplication(ApplicationStatus.inProgress, [paymentPending]) }),
        );
        const action$ = hot('-a', { a: requestAction }) as any;

        expectObservable(processNextApplicationStepEpic(action$))
          .toBe(`- ${NEXT_STEP_MAX_POLL_ATTEMPTS * NEXT_STEP_POLL_INTERVAL}ms a`, {
            a: navigateTo(TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE),
          });
      });
      expect(getApplicationDetailsApiMock).toHaveBeenCalledTimes(NEXT_STEP_MAX_POLL_ATTEMPTS + 1);
    });

    it('stops polling when step status is cleaned (page left)', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationDetailsApiMock.mockReturnValue(
          cold('a|', { a: buildApplication(ApplicationStatus.inProgress, [paymentPending]) }),
        );
        const action$ = hot(`-a ${NEXT_STEP_POLL_INTERVAL}ms b`, {
          a: requestAction,
          b: getApplicationStepStatusClean(),
        }) as any;

        expectObservable(processNextApplicationStepEpic(action$)).toBe('-');
      });
      expect(getApplicationDetailsApiMock).toHaveBeenCalledTimes(2);
    });

    it('emits error action when request fails', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getApplicationDetailsApiMock.mockReturnValue(cold('#', undefined, { response: {} }) as any);
        const action$ = hot('-a', { a: requestAction }) as any;

        expectObservable(processNextApplicationStepEpic(action$)).toBe('-a', {
          a: expect.objectContaining({ type: processNextApplicationStepError.type }),
        });
      });
    });
  });
});
