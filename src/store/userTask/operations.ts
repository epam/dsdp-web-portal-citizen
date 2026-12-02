import { Action } from 'redux';
import { StateObservable } from 'redux-observable';
import { Observable, of } from 'rxjs';
import {
  concatMap, filter, mergeMap,
} from 'rxjs/operators';

import * as api from 'api/taskManagement';
import * as formApi from 'api/formInteraction';
import * as documentsApi from 'api/documentsManagement';

import { ROUTES } from 'constants/routes';
import { formatFormSubmissionToTaskData } from '#shared/utils/formData';
import { UserTask } from '#shared/types/task';
import {
  formNotFoundErrorProps,
  tryAgainNotificationErrorProps,
} from 'constants/errorProps';
import { FileMetadata } from 'types/form';
import { ALL_TASKS_FILTER_PARAMS } from 'constants/tableFiltering';
import { notify, STATUSES } from 'reapop';
import i18n from 'localization';
import { prepareFileSubmission, fillFilesMetadata, getFileIdsWithoutMetadata } from '#web-components/utils';
import {
  getCriticalErrorProps, catchError, getNotificationErrorProps,
} from '#shared/utils/apiHelpers';
import {
  FileFullResponse, Form, MetadataSearchItem, TaskData,
} from '#web-components/components/Form/types';

import { customNavigateAction } from '#shared/utils/common';
import type { RootState } from '../rootReducer';
import { selectUserTaskForm } from './selectors';

import {
  getTaskRequest,
  getTaskSuccess,
  getTaskError,
  getFormSuccess,
  getPendingTaskRequest,
  getPendingTaskError,
  getPendingTaskSuccess,
  saveTaskRequest,
  saveTaskSuccess,
  saveTaskError,
} from './slice';

export const getFormByTaskIdEpic = (action$: Observable<Action>) => {
  const processFileMetadataPipe = (files: MetadataSearchItem[], taskResponse: UserTask, formResponse: Form) => {
    return documentsApi.getFilesMetadata(
      files,
      taskResponse.rootProcessInstanceId,
      taskResponse.id,
    )
      .pipe(
        mergeMap(({ response: metadataResponse }) => {
          const metadata = metadataResponse as FileMetadata[];
          const data = fillFilesMetadata(metadata, taskResponse.data, formResponse);
          const filledTask = {
            ...taskResponse,
            data,
          };
          return of(getTaskSuccess(filledTask), getFormSuccess(formResponse));
        }),
      );
  };

  return action$.pipe(
    filter(getTaskRequest.match),
    mergeMap(({ payload }) => {
      return api.getTaskById(payload).pipe(
        concatMap(({ response: taskResponse }) => formApi
          .getForm(taskResponse.formKey)
          .pipe(
            mergeMap(({ response: formResponse }) => {
              const files = (getFileIdsWithoutMetadata(
                formResponse,
                taskResponse.data as TaskData<Record<string, Partial<FileFullResponse & MetadataSearchItem>[]>>,
              ) || []) as MetadataSearchItem[];
              if (files.length > 0) {
                return processFileMetadataPipe(files, taskResponse, formResponse);
              }
              return of(getTaskSuccess(taskResponse), getFormSuccess(formResponse));
            }),
            catchError((serverResponse) => of(getTaskError(
              getCriticalErrorProps({ serverResponse, errorProps: formNotFoundErrorProps(), i18n }),
            ))),
          )),
        catchError((serverResponse) => of(getTaskError(getCriticalErrorProps({ serverResponse, i18n })))),
      );
    }),
  );
};

export const getPendingTaskEpic = (action$: Observable<Action>) => {
  return action$.pipe(
    filter(getPendingTaskRequest.match),
    mergeMap(({ payload }) => {
      const { processInstanceId } = payload;
      return api.getPendingTaskIdsList({ ...ALL_TASKS_FILTER_PARAMS, maxResults: 1 }, processInstanceId).pipe(
        mergeMap(({ response: newTasks }) => {
          const { id } = newTasks[0];
          const route = ROUTES.USER_TASK.replace(':stepId', id).replace(':applicationId', processInstanceId);
          return of(getPendingTaskSuccess(), customNavigateAction(route));
        }),
        catchError((serverResponse) => of(getPendingTaskError(getCriticalErrorProps({ serverResponse, i18n })))),
      );
    }),
  );
};

export const saveTaskEpic = (
  action$: Observable<Action>,
  state$: StateObservable<RootState>,
) => {
  return action$
    .pipe(
      filter(saveTaskRequest.match),
      mergeMap(({ payload }) => {
        const form = selectUserTaskForm(state$.value);
        const preparedFormData = prepareFileSubmission(form?.components || [], { data: payload.data });
        return api.saveTask(payload.taskId, formatFormSubmissionToTaskData(preparedFormData)).pipe(
          mergeMap(() => {
            return of(
              saveTaskSuccess(payload.data),
              notify(i18n.t('domains:form.messages.dataSavedSuccessfully'), STATUSES.success),
            );
          }),
          catchError((serverResponse) => {
            return of(saveTaskError(
              getNotificationErrorProps(serverResponse.response, tryAgainNotificationErrorProps()),
            ));
          }),
        );
      }),
    );
};
