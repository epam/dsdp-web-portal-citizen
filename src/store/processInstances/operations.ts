import { Observable, of } from 'rxjs';
import { Action } from '@reduxjs/toolkit';
import {
  filter,
  mergeMap,
} from 'rxjs/operators';

import * as api from 'api/processInstance';
import { tryAgainNotificationErrorProps } from 'constants/errorProps';
import { getCriticalErrorProps, catchError, getNotificationErrorProps } from '#shared/utils/apiHelpers';
import i18n from 'localization';
import {
  getProcessInstancesRequest,
  getProcessInstancesSuccess,
  getProcessInstancesError,
} from './slice';

export const getProcessInstancesEpic = (
  action$: Observable<Action>,
) => {
  return action$
    .pipe(
      filter(getProcessInstancesRequest.match),
      mergeMap(({ payload }) => {
        const { filterParams, isInitialRequest } = payload;
        const {
          page,
          rowsPerPage,
          order,
          orderField,
        } = filterParams;
        const firstResult = page * rowsPerPage;
        return api.getProcessInstancesList({
          offset: firstResult,
          limit: rowsPerPage + 1,
          sort: `${order}(${orderField})`,
        }).pipe(
          mergeMap((response) => {
            return of(
              getProcessInstancesSuccess({
                list: response.response,
                filterParams,
              }),
            );
          }),
          catchError((serverResponse) => of(getProcessInstancesError(
            isInitialRequest
              ? getCriticalErrorProps({ serverResponse, i18n })
              : getNotificationErrorProps(serverResponse.response, tryAgainNotificationErrorProps()),
          ))),
        );
      }),
    );
};
