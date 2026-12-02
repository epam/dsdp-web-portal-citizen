import { Observable, of } from 'rxjs';
import { Action } from '@reduxjs/toolkit';
import {
  filter,
  map,
  mergeMap,
  concatMap,
} from 'rxjs/operators';

import * as api from 'api/processDefinition';
import * as formApi from 'api/formInteraction';
import { createApplicationRequest } from 'store/applications/slice';
import { processDefinitionFormatter } from 'utils/processDefinition';
import {
  processDefinitionFormNotFoundErrorProps,
  processDefinitionNotFoundErrorProps,
  processDefinitionForbiddenErrorProps,
} from 'constants/errorProps';
import { ROUTES } from 'constants/routes';
import i18n from 'localization';
import {
  getCriticalErrorProps,
  catchError,
  getComponentErrorProps,
} from '#shared/utils/apiHelpers';

import {
  getProcessDefinitionsRequest,
  getProcessDefinitionsSuccess,
  getProcessDefinitionsError,
  getProcessDefinitionFormRequest,
  getProcessDefinitionSuccess,
  getProcessDefinitionFormSuccess,
  getProcessDefinitionFormError,
  getProcessDefinitionError,
  getGroupedProcessDefinitionsError,
  getGroupedProcessDefinitionsRequest,
  getGroupedProcessDefinitionsSuccess,
} from './slice';

export const getProcessDefinitionsEpic = (
  action$: Observable<Action>,
) => {
  return action$
    .pipe(
      filter(getProcessDefinitionsRequest.match),
      mergeMap(() => {
        return api.getProcessListDefinitions().pipe(
          map((response) => {
            const formattedProcessDefinitionList = processDefinitionFormatter(response.response);
            return getProcessDefinitionsSuccess(formattedProcessDefinitionList);
          }),
          catchError((serverResponse) => of(
            getProcessDefinitionsError(getCriticalErrorProps({ serverResponse, i18n })),
          )),
        );
      }),
    );
};

export const getGroupedProcessDefinitionsEpic = (
  action$: Observable<Action>,
) => {
  return action$
    .pipe(
      filter(getGroupedProcessDefinitionsRequest.match),
      mergeMap(() => {
        return api.getGroupedProcessListDefinitions().pipe(
          map((response) => {
            return getGroupedProcessDefinitionsSuccess(response.response);
          }),
          catchError((serverResponse) => of(
            getGroupedProcessDefinitionsError(getComponentErrorProps({ serverResponse, i18n })),
          )),
        );
      }),
    );
};

export const getFormByProcessDefinitionKeyEpic = (action$: Observable<Action>) => {
  return action$.pipe(
    filter(getProcessDefinitionFormRequest.match),
    mergeMap(({ payload }) => {
      return api.getProcessDefinitionByKey(payload).pipe(
        concatMap(({ response: processResponse }) => {
          if (!processResponse.formKey) {
            return of(createApplicationRequest({ serviceId: payload }));
          }
          return formApi
            .getForm(processResponse.formKey)
            .pipe(
              mergeMap(({ response: formResponse }) => of(
                getProcessDefinitionSuccess(processResponse),
                getProcessDefinitionFormSuccess(formResponse),
              )),
              catchError((serverResponse) => of(getProcessDefinitionFormError(
                getCriticalErrorProps({ serverResponse, errorProps: processDefinitionFormNotFoundErrorProps(), i18n }),
              ))),
            );
        }),
        catchError((serverResponse) => {
          if (serverResponse.status === 404) {
            return of(getProcessDefinitionError(
              getCriticalErrorProps({ serverResponse, errorProps: processDefinitionNotFoundErrorProps(), i18n }),
            ));
          }
          if (serverResponse.status === 403) {
            return of(getProcessDefinitionError(
              getCriticalErrorProps({ serverResponse, errorProps: processDefinitionForbiddenErrorProps(), i18n }),
            ));
          }
          return of(getProcessDefinitionError(
            getCriticalErrorProps({
              serverResponse,
              options: { link: ROUTES.PROCESS_INSTANCE_LIST, title: 'pages:startForm.backLinkCaption' },
              i18n,
            }),
          ));
        }),
      );
    }),
  );
};
