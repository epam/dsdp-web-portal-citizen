import { Action } from '@reduxjs/toolkit';
import {
  filter, from, mergeMap, Observable, of,
} from 'rxjs';
import { catchError as rxCatchError } from 'rxjs/operators';
import * as delegationsApi from 'api/delegations';
import { notFoundErrorProps, tryAgainNotificationErrorProps } from 'constants/errorProps';
import { getCriticalErrorProps } from '#shared/utils/apiHelpers';
import i18n from 'localization';
import { notify } from 'reapop';
import { customNavigateAction } from '#shared/utils/common';
import { ROUTES } from 'constants/routes';
import {
  getDelegationsRequest,
  getDelegationsSuccess,
  getDelegationsError,
  employeeLookupRequest,
  employeeLookupSuccess,
  employeeLookupNotFound,
  employeeLookupError,
  createDelegationRequest,
  createDelegationSuccess,
  createDelegationError,
  getDelegationRequest,
  getDelegationSuccess,
  getDelegationError,
  getDelegationServicesRequest,
  getDelegationServicesSuccess,
  getDelegationServicesError,
  setDelegationServicesRequest,
  setDelegationServicesSuccess,
  setDelegationServicesError,
  deleteDelegationServicesRequest,
  deleteDelegationServicesSuccess,
  deleteDelegationServicesError,
  removeDelegationRequest,
  removeDelegationSuccess,
  removeDelegationError,
  toggleDelegationServiceRequest,
  toggleDelegationServiceSuccess,
  toggleDelegationServiceError,
  updateDelegationServicePeriodRequest,
  updateDelegationServicePeriodSuccess,
  updateDelegationServicePeriodError,
  getDelegationRuntimeInstancesCountRequest,
  getDelegationRuntimeInstancesCountSuccess,
  getDelegationRuntimeInstancesCountError,
} from './slice';

export const getDelegationsEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDelegationsRequest.match),
  mergeMap(({ payload }) => delegationsApi.getDelegations(payload).pipe(
    mergeMap((response) => of(getDelegationsSuccess(response.response))),
    rxCatchError((serverResponse) => of(getDelegationsError(
      [{
        ...tryAgainNotificationErrorProps(),
        traceId: serverResponse.response?.traceId,
      }],
    ))),
  )),
);

export const employeeLookupEpic = (action$: Observable<Action>) => action$.pipe(
  filter(employeeLookupRequest.match),
  mergeMap(({ payload }) => delegationsApi.lookupEmployee(payload).pipe(
    mergeMap((response) => of(employeeLookupSuccess(response.response))),
    rxCatchError((serverResponse) => {
      if (serverResponse.status === 404) {
        return from([
          employeeLookupNotFound('delegations.addEmployee.notFoundBanner'),
          employeeLookupError([]),
        ]);
      }
      return of(employeeLookupError([{
        ...tryAgainNotificationErrorProps(),
        traceId: serverResponse.response?.traceId,
      }]));
    }),
  )),
);

export const getDelegationEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDelegationRequest.match),
  mergeMap(({ payload: { delegationId } }) => delegationsApi.getDelegation(delegationId).pipe(
    mergeMap((response) => of(getDelegationSuccess(response.response))),
    rxCatchError((serverResponse) => {
      if (serverResponse.status === 404) {
        return of(getDelegationError([notFoundErrorProps()]));
      }
      return of(getDelegationError([getCriticalErrorProps({ serverResponse, i18n })]));
    }),
  )),
);

export const getDelegationServicesEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDelegationServicesRequest.match),
  mergeMap(({ payload: { delegationId } }) => delegationsApi.getDelegationServices(delegationId).pipe(
    mergeMap((response) => of(getDelegationServicesSuccess(response.response))),
    rxCatchError((serverResponse) => of(getDelegationServicesError([{
      ...tryAgainNotificationErrorProps(),
      traceId: serverResponse.response?.traceId,
    }]))),
  )),
);

export const createDelegationEpic = (action$: Observable<Action>) => action$.pipe(
  filter(createDelegationRequest.match),
  mergeMap(({ payload: { ...apiPayload } }) => delegationsApi.createDelegation(apiPayload).pipe(
    mergeMap(({ response }) => {
      return of(
        createDelegationSuccess(response),
        customNavigateAction(ROUTES.DELEGATIONS_SET_ACCESS.replace(':delegationId', response.id)),
      );
    }),
    rxCatchError((serverResponse) => of(createDelegationError([{
      ...tryAgainNotificationErrorProps(),
      traceId: serverResponse.response?.traceId,
    }]))),
  )),
);

const alreadyRemoved404 = () => notify(
  i18n.t('pages:delegations.removeEmployee.alreadyRemoved'),
  'warning',
);

const conflictNotification409 = () => notify(
  i18n.t('pages:delegations.accessRightsChanged.description'),
  'error',
  {
    title: i18n.t('pages:delegations.accessRightsChanged.title'),
    buttons: [{
      name: i18n.t('pages:delegations.accessRightsChanged.refreshButton'),
      primary: true,
      onClick: () => window.location.reload(),
    }],
  },
);

export const setDelegationServicesEpic = (action$: Observable<Action>) => action$.pipe(
  filter(setDelegationServicesRequest.match),
  mergeMap(({ payload: { delegationId, services, version } }) => delegationsApi
    .setDelegationServices(delegationId, { services }, version).pipe(
      mergeMap(({ response }) => of(setDelegationServicesSuccess(response))),
      rxCatchError((serverResponse) => {
        if (serverResponse.status === 404) {
          return from([
            setDelegationServicesError([]),
            alreadyRemoved404(),
            customNavigateAction(ROUTES.DELEGATIONS),
          ]);
        }
        if (serverResponse.status === 409) {
          return from([setDelegationServicesError([]), conflictNotification409()]);
        }
        return of(setDelegationServicesError([{
          ...tryAgainNotificationErrorProps(),
          traceId: serverResponse.response?.traceId,
        }]));
      }),
    )),
);

export const deleteDelegationServicesEpic = (action$: Observable<Action>) => action$.pipe(
  filter(deleteDelegationServicesRequest.match),
  mergeMap(({ payload: { delegationId, version } }) => delegationsApi
    .deleteDelegationServices(delegationId, version).pipe(
      mergeMap(({ response }) => of(deleteDelegationServicesSuccess(response))),
      rxCatchError((serverResponse) => {
        if (serverResponse.status === 404) {
          return from([
            deleteDelegationServicesError([]),
            alreadyRemoved404(),
            customNavigateAction(ROUTES.DELEGATIONS),
          ]);
        }
        if (serverResponse.status === 409) {
          return from([deleteDelegationServicesError([]), conflictNotification409()]);
        }
        return of(deleteDelegationServicesError([{
          ...tryAgainNotificationErrorProps(),
          traceId: serverResponse.response?.traceId,
        }]));
      }),
    )),
);

export const removeDelegationEpic = (action$: Observable<Action>) => action$.pipe(
  filter(removeDelegationRequest.match),
  mergeMap(({ payload: { delegationId, version } }) => delegationsApi.removeDelegation(delegationId, version).pipe(
    mergeMap(() => from([
      removeDelegationSuccess(delegationId),
      notify(i18n.t('pages:delegations.removeEmployee.success'), 'success'),
      customNavigateAction(ROUTES.DELEGATIONS, { replace: true }),
    ])),
    rxCatchError((serverResponse) => {
      if (serverResponse.status === 404) {
        return from([
          removeDelegationSuccess(delegationId),
          alreadyRemoved404(),
          customNavigateAction(ROUTES.DELEGATIONS, { replace: true }),
        ]);
      }
      if (serverResponse.status === 409) {
        return from([removeDelegationError([]), conflictNotification409()]);
      }
      return of(removeDelegationError([{
        ...tryAgainNotificationErrorProps(),
        traceId: serverResponse.response?.traceId,
      }]));
    }),
  )),
);

export const updateDelegationServicePeriodEpic = (action$: Observable<Action>) => action$.pipe(
  filter(updateDelegationServicePeriodRequest.match),
  mergeMap(({
    payload: {
      delegationId, serviceId, startDate, endDate, version,
    },
  }) => delegationsApi
    .updateDelegationService(delegationId, serviceId, { startDate, endDate }, version).pipe(
      mergeMap(({ response }) => of(
        updateDelegationServicePeriodSuccess({ delegation: response, serviceId }),
      )),
      rxCatchError((serverResponse) => {
        if (serverResponse.status === 404) {
          return from([
            updateDelegationServicePeriodError([]),
            alreadyRemoved404(),
            customNavigateAction(ROUTES.DELEGATIONS),
          ]);
        }
        if (serverResponse.status === 409) {
          return from([deleteDelegationServicesError([]), conflictNotification409()]);
        }
        return of(updateDelegationServicePeriodError([{
          ...tryAgainNotificationErrorProps(),
          traceId: serverResponse.response?.traceId,
        }]));
      }),
    )),
);

export const getDelegationRuntimeInstancesCountEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDelegationRuntimeInstancesCountRequest.match),
  mergeMap(({ payload: { delegationId } }) => delegationsApi.getDelegationProcessInstances({
    delegationId,
    offset: 0,
    limit: 1000,
    sort: 'desc(startTime)',
  }).pipe(
    mergeMap(({ response }) => of(getDelegationRuntimeInstancesCountSuccess(response.length))),
    rxCatchError((serverResponse) => {
      if (serverResponse.status === 404) {
        return of(getDelegationRuntimeInstancesCountError([]));
      }
      return of(getDelegationRuntimeInstancesCountError([{
        ...tryAgainNotificationErrorProps(),
        traceId: serverResponse.response?.traceId,
      }]));
    }),
  )),
);

export const toggleDelegationServiceEpic = (action$: Observable<Action>) => action$.pipe(
  filter(toggleDelegationServiceRequest.match),
  mergeMap(({
    payload: {
      delegationId, serviceId, enabled, version,
    },
  }) => {
    const errorActions = (serverResponse: { status?: number; response?: { traceId?: string } }) => {
      if (serverResponse.status === 404) {
        return from([
          toggleDelegationServiceError({ serviceId, errors: [] }),
          alreadyRemoved404(),
          customNavigateAction(ROUTES.DELEGATIONS),
        ]);
      }
      if (serverResponse.status === 409) {
        return from([
          toggleDelegationServiceError({ serviceId, errors: [] }),
          conflictNotification409(),
        ]);
      }
      return of(toggleDelegationServiceError({
        serviceId,
        errors: [{
          ...tryAgainNotificationErrorProps(),
          traceId: serverResponse.response?.traceId,
        }],
      }));
    };

    if (enabled) {
      return delegationsApi.enableDelegationService(delegationId, serviceId, version).pipe(
        mergeMap(({ response }) => from([
          toggleDelegationServiceSuccess({ serviceId }),
          setDelegationServicesSuccess(response),
        ])),
        rxCatchError(errorActions),
      );
    }

    return delegationsApi.disableDelegationService(delegationId, serviceId, version).pipe(
      mergeMap(({ response }) => from([
        toggleDelegationServiceSuccess({ serviceId }),
        setDelegationServicesSuccess(response),
      ])),
      rxCatchError(errorActions),
    );
  }),
);
