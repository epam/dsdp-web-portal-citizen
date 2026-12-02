import { Action } from '@reduxjs/toolkit';
import {
  filter, mergeMap, Observable, map, of,
  concatMap,
  interval,
  take,
  EMPTY,
  takeWhile,
  takeUntil,
  switchMap,
  concat,
  defer,
} from 'rxjs';
import * as api from 'api/serviceManagement';
import * as formApi from 'api/formInteraction';
import * as documentsApi from 'api/documentsManagement';
import { ApplicationStatus, ApplicationStepStatus } from 'api/serviceManagement/types';
import {
  catchError, getCriticalErrorProps, getNotificationErrorProps, isConflictError, isPermissionError, isValidationError,
} from '#shared/utils/apiHelpers';
import { customNavigateAction } from '#shared/utils/common';
import { ROUTES, TAB_ROUTES } from 'constants/routes';
import {
  conflictNotificationErrorProps,
  formNotFoundErrorProps,
  permissionNotificationErrorProps,
  tryAgainNotificationErrorProps,
} from 'constants/errorProps';
import { formatFormSubmissionToTaskData, getValidationErrors } from '#shared/utils/formData';
import { ErrorInfo } from '#web-components/types/common';
import i18n from 'localization';
import { prepareFileSubmission } from '#web-components/components/Form/utils';
import { selectUserTaskForm, getFormSuccess, getTaskClean } from 'store/userTask';
import { selectProcessDefinitionForm } from 'store/processDefinitions';
import { RootState } from 'store/rootReducer';
import { StateObservable } from 'redux-observable';
import { AjaxError } from 'rxjs/ajax';
import { notify } from 'reapop';
import { fillFilesMetadata, getFileIdsWithoutMetadata } from '#web-components/utils';
import {
  FileFullResponse, Form, MetadataSearchItem, TaskData,
} from '#web-components/components/Form/types';
import {
  createApplicationError,
  createApplicationRequest,
  createApplicationSuccess,
  getApplicationStepStatusClean,
  getApplicationStepStatusError,
  getApplicationStepStatusRequest,
  getApplicationStepStatusSuccess,
  processNextApplicationStepError,
  processNextApplicationStepRequest,
  submitApplicationStepError,
  submitApplicationStepRequest,
  submitApplicationStepSuccess,
} from './slice';

const getResultObservable = (route: string, ...successActions: Action[]) => of(
  customNavigateAction(route, { state: { forceLeave: true } }),
  ...successActions,
);

const prepareStepErrors = (response: AjaxError, form: ReturnType<typeof selectUserTaskForm>): Array<ErrorInfo> => {
  let errors: Array<ErrorInfo> = [];
  if (isValidationError(response)) {
    errors = getValidationErrors(i18n, response, form);
  }

  if (isConflictError(response)) {
    errors = [
      getNotificationErrorProps(response.response, conflictNotificationErrorProps()),
    ];
  }

  if (isPermissionError(response)) {
    errors = [getNotificationErrorProps(response.response, permissionNotificationErrorProps())];
  }
  return errors.length ? errors : [
    getNotificationErrorProps(response.response, tryAgainNotificationErrorProps()),
  ];
};

const processApplicationActions = (
  responseApplication: api.ApplicationResponse['application'],
  ...successActions: Action[]
) => {
  if (responseApplication.status === ApplicationStatus.completed) {
    return getResultObservable(
      TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
      ...successActions,
    );
  }
  const pendingSteps = responseApplication.steps.filter((step) => step.status === ApplicationStepStatus.pending);
  if (pendingSteps.length === 0) {
    return getResultObservable(
      TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE,
      ...successActions,
    );
  }
  const nextStep = pendingSteps[0];
  const nextStepRoute = ROUTES.USER_TASK
    .replace(':applicationId', responseApplication.id)
    .replace(':stepId', nextStep.id);
  // application status is 'in_progress' and we have another step to proceed to
  return getResultObservable(
    nextStepRoute,
    ...successActions,
  );
};

const processFileMetadataPipe = (
  files: MetadataSearchItem[],
  stepData: api.FormSubmissionStep['form']['data'],
  formResponse: Form,
  applicationId: string,
  stepId: string,
) => {
  return documentsApi.getFilesMetadata(
    files,
    applicationId,
    stepId,
  )
    .pipe(
      mergeMap(({ response: metadata }) => {
        const data = fillFilesMetadata(metadata, stepData, formResponse);
        const filledTask = {
          ...stepData,
          ...data,
        } as api.FormSubmissionStep['form']['data'];
        return of(filledTask);
      }),
    );
};

export const createApplicationEpic = (
  action$: Observable<Action>,
  state$: StateObservable<RootState>,
) => {
  return action$.pipe(
    filter(createApplicationRequest.match),
    mergeMap(({ payload }) => {
      const form = selectProcessDefinitionForm(state$.value);
      const preparedFormData = prepareFileSubmission(form?.components || [], { data: payload.data || {} });
      return api.createApplication(payload.serviceId, preparedFormData.data).pipe(
        mergeMap(({ response }) => {
          return processApplicationActions(
            response.application,
            createApplicationSuccess(response.application),
          );
        }),
        catchError((response) => {
          const errors = prepareStepErrors(response, form);
          return of(createApplicationError(errors));
        }),
      );
    }),
  );
};

export const submitApplicationStepEpic = (
  action$: Observable<Action>,
  state$: StateObservable<RootState>,
) => {
  return action$.pipe(
    filter(submitApplicationStepRequest.match),
    mergeMap(({ payload }) => {
      const form = selectUserTaskForm(state$.value);
      const preparedFormData = prepareFileSubmission(form?.components || [], { data: payload.data || {} });
      const stepData = formatFormSubmissionToTaskData(preparedFormData).data;
      const request$ = payload.signature
        ? api.submitApplicationStepWithSign(payload.applicationId, payload.stepId, stepData, payload.signature)
        : api.submitApplicationStep(payload.applicationId, payload.stepId, stepData);
      return request$.pipe(
        mergeMap(({ response }) => {
          return processApplicationActions(
            response.application,
            getTaskClean(),
            submitApplicationStepSuccess(response.application),
          );
        }),
        catchError((error) => {
          const errors = prepareStepErrors(error, form);
          return of(submitApplicationStepError(errors));
        }),
      );
    }),
  );
};

const handleSignStatusResponse = (
  response: api.ApplicationStepDetails,
  applicationId: string,
) => {
  const notificationMessage: Parameters<typeof notify> = response.status === ApplicationStepStatus.rejected
    ? [
      i18n.t('components:signWidget.signRejectedNotification'),
      'warning',
      { title: i18n.t('components:signWidget.signRejectedNotificationTitle') },
    ]
    : [i18n.t('components:signWidget.signSuccessNotification'), 'success'];

  return api.getApplicationDetails(applicationId).pipe(
    mergeMap(({ response: appResponse }) => concat(
      of(notify(...notificationMessage)),
      defer(() => processApplicationActions(appResponse.application)),
    )),
  );
};

const handleMaxWaitingTime = () => concat(
  of(
    notify(
      i18n.t('components:signWidget.maxWaitingTimeReached'),
      'warning',
      { title: i18n.t('components:signWidget.maxWaitingTimeReachedTitle') },
    ),
  ),
  defer(() => of(
    customNavigateAction(TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE, { state: { forceLeave: true } }),
  )),
);

const handleExpiredSignTask = (applicationId: string) => api.getApplicationDetails(applicationId).pipe(
  mergeMap(({ response: appResponse }) => concat(
    of(
      notify(
        i18n.t('components:signWidget.signExpiredNotificationMessage'),
        'warning',
        { title: i18n.t('components:signWidget.signExpiredNotificationTitle') },
      ),
    ),
    defer(() => processApplicationActions(appResponse.application)),
  )),
);

export const pollSignStatusEpic = (
  action$: Observable<Action>,
) => {
  const POLL_INTERVAL = 2 * 1000; // 2 seconds
  const DEFAULT_TTL = 5 * 60; // 5 minutes

  return action$.pipe(
    filter(getApplicationStepStatusSuccess.match),
    filter(({ payload }) => {
      return (payload.step.type === api.ApplicationStepType.asanSign
        || payload.step.type === api.ApplicationStepType.simaSign)
      && payload.step.status === ApplicationStepStatus.pending && !!payload.applicationId;
    }),
    switchMap(({ payload }) => {
      // Start polling after a delay
      const signStep = payload.step as api.AsanSignStep | api.SimaSignStep;
      const maxPollAttempts = Math.ceil((signStep.details.ttl ?? DEFAULT_TTL) / (POLL_INTERVAL / 1000));
      return interval(POLL_INTERVAL).pipe(
        take(maxPollAttempts),
        // actions with application id already filtered in previous step
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        mergeMap((attemptIndex) => api.getApplicationStepStatus(payload.applicationId!, payload.step.id).pipe(
          map(({ response }) => response),
          mergeMap((response) => {
            // if status is not pending, step is signed successfully or rejected
            if (response.status !== ApplicationStepStatus.pending) {
              // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
              return handleSignStatusResponse(response, payload.applicationId!);
            }
            // If still pending and this is the last attempt, redirect to active applications list
            if (attemptIndex === maxPollAttempts - 1) {
              return handleMaxWaitingTime();
            }
            // If still pending, continue polling (return empty)
            return EMPTY;
          }),
          catchError((pollingErrorResponse) => {
            if (pollingErrorResponse.status === 404) {
              // missing task, probably sign task is expired
              // actions with application id already filtered in previous step
              // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
              return handleExpiredSignTask(payload.applicationId!);
            }

            // On error, you might want to stop polling or handle it differently
            return of(getApplicationStepStatusError([tryAgainNotificationErrorProps()]));
          }),
        )),
        // Stop polling once we get a non-pending status
        takeWhile<Action>((action) => action.type !== getApplicationStepStatusSuccess.type, true),
        // Stop polling when user navigates away (component unmount) or requests a different step
        takeUntil(
          action$.pipe(
            filter((action) => getApplicationStepStatusClean.match(action)
              || getApplicationStepStatusRequest.match(action)),
          ),
        ),
      );
    }),
  );
};

const handleFormSubmissionStep = (
  stepResponse: api.ApplicationStepDetails & (api.FormSubmissionStep | api.SignatureUpload | api.FormSignatureStep),
  applicationId: string,
) => formApi.getForm(stepResponse.form.key || '').pipe(
  concatMap(({ response: form }) => {
    const files = (getFileIdsWithoutMetadata(
      form,
      stepResponse.form.data as TaskData<Record<string, Partial<FileFullResponse & MetadataSearchItem>[]>>,
    ) || []) as MetadataSearchItem[];

    // Step must be dispatched before the form: Formio reads evalContext (formVariables) only once,
    // when the form instance is created as soon as form components appear in the store
    if (files.length === 0) {
      return of(
        getApplicationStepStatusSuccess({ step: stepResponse, applicationId }),
        getFormSuccess(form),
      );
    }

    return processFileMetadataPipe(files, stepResponse.form.data, form, applicationId, stepResponse.id).pipe(
      mergeMap((filledStepData) => of(
        getApplicationStepStatusSuccess({
          step: { ...stepResponse, form: { ...stepResponse.form, data: filledStepData } },
          applicationId,
        }),
        getFormSuccess(form),
      )),
    );
  }),
  catchError((serverResponse) => of(getApplicationStepStatusError([
    getCriticalErrorProps({ serverResponse, errorProps: formNotFoundErrorProps(), i18n }),
  ]))),
);

export const getApplicationStepStatusEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getApplicationStepStatusRequest.match),
    mergeMap(({ payload }) => {
      return api.getApplicationStepStatus(payload.applicationId, payload.stepId).pipe(
        concatMap(({ response: stepResponse }) => {
          // if step type formSubmission also download form by formKey
          if (
            (stepResponse.type === api.ApplicationStepType.formSubmission
              || stepResponse.type === api.ApplicationStepType.signatureUpload
              || stepResponse.type === api.ApplicationStepType.formSignature)
          ) {
            return handleFormSubmissionStep(
              stepResponse as api.ApplicationStepDetails
              & (api.FormSubmissionStep | api.SignatureUpload | api.FormSignatureStep),
              payload.applicationId,
            );
          }
          return of(getApplicationStepStatusSuccess({ step: stepResponse, applicationId: payload.applicationId }));
        }),
        catchError((serverResponse) => of(
          getApplicationStepStatusError([getCriticalErrorProps({ serverResponse, i18n })]),
        )),
      );
    }),
  );
};

export const NEXT_STEP_POLL_INTERVAL = 1000;
export const NEXT_STEP_MAX_POLL_ATTEMPTS = 30;

const getStepsSignature = (steps: api.ApplicationStep[]) => steps
  .map(({ id, status }) => `${id}:${status}`)
  .join('|');

export const processNextApplicationStepEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(processNextApplicationStepRequest.match),
    switchMap(({ payload }) => api.getApplicationDetails(payload.applicationId).pipe(
      mergeMap(({ response: { application: initialApplication } }) => {
        if (initialApplication.status === ApplicationStatus.completed) {
          return processApplicationActions(initialApplication);
        }
        const initialSignature = getStepsSignature(initialApplication.steps);

        return interval(NEXT_STEP_POLL_INTERVAL).pipe(
          take(NEXT_STEP_MAX_POLL_ATTEMPTS),
          concatMap((attemptIndex) => api.getApplicationDetails(payload.applicationId).pipe(
            mergeMap(({ response: { application } }) => {
              if (
                application.status === ApplicationStatus.completed
                || getStepsSignature(application.steps) !== initialSignature
              ) {
                return processApplicationActions(application);
              }
              if (attemptIndex === NEXT_STEP_MAX_POLL_ATTEMPTS - 1) {
                return getResultObservable(TAB_ROUTES.PROCESS_INSTANCE_LIST_ACTIVE);
              }
              return EMPTY;
            }),
          )),
          take(1),
        );
      }),
      takeUntil(action$.pipe(filter(getApplicationStepStatusClean.match))),
      catchError((serverResponse) => of(
        processNextApplicationStepError(
          [getNotificationErrorProps(serverResponse.response, tryAgainNotificationErrorProps())],
        ),
      )),
    )),
  );
};
