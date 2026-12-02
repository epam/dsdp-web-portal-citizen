import { Action } from '@reduxjs/toolkit';
import { Observable, of } from 'rxjs';
import { filter, mergeMap } from 'rxjs/operators';
import { catchError as rxCatchError } from 'rxjs/operators';
import * as delegationsApi from 'api/delegations';
import { getCriticalErrorProps, getNotificationErrorProps } from '#shared/utils/apiHelpers';
import { tryAgainNotificationErrorProps } from 'constants/errorProps';
import i18n from 'localization';
import {
  getDelegationProcessInstancesRequest,
  getDelegationProcessInstancesSuccess,
  getDelegationProcessInstancesError,
  getDelegationHistoryTasksRequest,
  getDelegationHistoryTasksSuccess,
  getDelegationHistoryTasksError,
} from './slice';

export const getDelegationProcessInstancesEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDelegationProcessInstancesRequest.match),
  mergeMap(({ payload }) => {
    const { delegationId, filterParams, isInitialRequest } = payload;
    const { page, rowsPerPage, order, orderField } = filterParams;
    return delegationsApi.getDelegationProcessInstances({
      delegationId,
      offset: page * rowsPerPage,
      limit: rowsPerPage + 1,
      sort: `${order}(${orderField})`,
    }).pipe(
      mergeMap((response) => of(
        getDelegationProcessInstancesSuccess({ list: response.response, filterParams }),
      )),
      rxCatchError((serverResponse) => of(getDelegationProcessInstancesError(
        isInitialRequest
          ? getCriticalErrorProps({ serverResponse, i18n })
          : getNotificationErrorProps(serverResponse.response, tryAgainNotificationErrorProps()),
      ))),
    );
  }),
);

export const getDelegationHistoryTasksEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDelegationHistoryTasksRequest.match),
  mergeMap(({ payload }) => {
    const { delegationId, filterParams, isInitialRequest } = payload;
    const { page, rowsPerPage, order, orderField } = filterParams;
    return delegationsApi.getDelegationHistoryTasks({
      delegationId,
      offset: page * rowsPerPage,
      limit: rowsPerPage + 1,
      sort: `${order}(${orderField})`,
    }).pipe(
      mergeMap((response) => of(
        getDelegationHistoryTasksSuccess({ list: response.response, filterParams }),
      )),
      rxCatchError((serverResponse) => of(getDelegationHistoryTasksError(
        isInitialRequest
          ? getCriticalErrorProps({ serverResponse, i18n })
          : getNotificationErrorProps(serverResponse.response, tryAgainNotificationErrorProps()),
      ))),
    );
  }),
);