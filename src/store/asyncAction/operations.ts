import { Action } from 'redux';
import { Observable, of } from 'rxjs';
import { filter, mergeMap } from 'rxjs/operators';
import { notify } from 'reapop';
import isArray from 'lodash/isArray';

import { ERROR_TYPE } from '#shared/types/common';
import { defaultNotificationErrorProps } from 'constants/errorProps';
import { resolveI18nField } from 'utils/resolveI18n';
import { isErrorAction } from './utils';

export const handleNonCriticalErrorsEpic = (action$: Observable<Action>) => {
  return action$.pipe(
    filter(isErrorAction),
    filter(({ payload }) => {
      const errors = isArray(payload) ? payload : payload ? [payload] : [];
      return !!errors.find((error) => error.type === ERROR_TYPE.NOTIFICATION);
    }),
    mergeMap(({ payload }) => {
      const errors = isArray(payload) ? payload : payload ? [payload] : [];
      return of(
        ...errors
          .filter(({ type }) => type === ERROR_TYPE.NOTIFICATION)
          .map((errorInfo) => {
            const { componentProps } = defaultNotificationErrorProps();
            const message = resolveI18nField(errorInfo.message)
              ?? resolveI18nField(defaultNotificationErrorProps().message);
            const title = resolveI18nField(errorInfo.componentProps?.title) ?? resolveI18nField(componentProps.title);
            const traceId = errorInfo?.traceId;
            return notify(message ?? '', 'error', {
              title,
              traceId,
            });
          }),
      );
    }),
  );
};
