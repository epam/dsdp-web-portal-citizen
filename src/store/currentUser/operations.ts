import { Action } from 'redux';
import { Observable, of } from 'rxjs';
import {
  filter,
  map,
  mergeMap,
  tap,
} from 'rxjs/operators';
import * as api from 'api/user';
import { API_URL } from 'constants/baseUrl';
import { catchError } from '#shared/utils/apiHelpers';

import {
  getAvatarError,
  getAvatarRequest,
  getAvatarSuccess,
  getInfoError,
  getInfoRequest,
  getInfoSuccess,
  loginRequest,
} from './slice';

export const userLoginEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(loginRequest.match),
    tap(() => {
      // TODO: epic is not used, because strange behavior of browser, when doing navigation from epic.
      //  On localhost everything is fine
      const baseUrl = API_URL || window.location.origin;
      window.location.replace(`${baseUrl}/process-instance-list`);
    }),
  );
};

export const getUserInfoEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getInfoRequest.match),
    mergeMap(() => {
      return api.getInfo().pipe(
        mergeMap(({ response }) => {
          return of(getInfoSuccess(response), getAvatarRequest());
        }),
        catchError((error) => of(getInfoError({ httpStatus: error.status }))),
      );
    }),
  );
};

export const getAvatarEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getAvatarRequest.match),
    mergeMap(() => {
      return api.getUserPhoto().pipe(
        map(({ response }) => {
          return response
            ? getAvatarSuccess(`data:image/png;base64,${response}`)
            : getAvatarError();
        }),
        catchError(() => of(getAvatarError())),
      );
    }),
  );
};
