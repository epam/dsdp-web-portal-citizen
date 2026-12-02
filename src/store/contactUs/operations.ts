import { Action } from '@reduxjs/toolkit';
import {
  filter, mergeMap, Observable, of, switchMap,
} from 'rxjs';
import { catchError as rxCatchError } from 'rxjs/operators';
import i18n from 'localization';
import {
  tryAgainNotificationErrorProps,
  rateLimitModifiedNotificationErrorProps, captchaNotificationErrorProps,
} from 'constants/errorProps';
import * as contactUsApi from 'api/contactUs';
import { getContactPageContent } from 'api/cms';
import { catchError, getCriticalErrorProps } from '#shared/utils/apiHelpers';
import {
  submitContactUsRequest, submitContactUsSuccess, submitContactUsError, submitContactUsValidationErrors,
  getContactUsContentRequest, getContactUsContentSuccess, getContactUsContentError,
} from './slice';

export const getContactUsContentEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getContactUsContentRequest.match),
  switchMap(() => getContactPageContent().pipe(
    mergeMap((response) => of(getContactUsContentSuccess(response.response.data))),
    catchError((serverResponse) => of(
      getContactUsContentError([getCriticalErrorProps({ serverResponse, i18n })]),
    )),
  )),
);

export const submitContactUsEpic = (action$: Observable<Action>) => action$.pipe(
  filter(submitContactUsRequest.match),
  mergeMap(({ payload }) => contactUsApi.submitContactUs(payload).pipe(
    mergeMap((response) => {
      const requestId = response.response?.requestId ?? null;
      const search = new URLSearchParams({ status: 'success' });
      if (requestId) search.set('requestId', requestId);
      search.set('email', payload.email);

      window.location.href = `${window.location.pathname}?${search.toString()}`;
      return of(submitContactUsSuccess(requestId));
    }),
    rxCatchError((serverResponse) => {
      const { response } = serverResponse;
      if (serverResponse.status === 429) {
        return of(submitContactUsError([rateLimitModifiedNotificationErrorProps('errors:contactUsRateLimit')]));
      }
      if (serverResponse.status === 503) {
        return of(submitContactUsError([captchaNotificationErrorProps('errors:captchaUnavailable')]));
      }
      if (serverResponse.status === 400 && serverResponse.response.messageKey === 'CAPTCHA_INVALID') {
        return of(submitContactUsError([captchaNotificationErrorProps('errors:captchaScoreBelow')]));
      }
      if (Array.isArray(response?.errors) && response.errors.length > 0) {
        return of(submitContactUsValidationErrors(response.errors));
      }
      return of(submitContactUsError([{
        ...tryAgainNotificationErrorProps(),
        message: response?.message || tryAgainNotificationErrorProps().message,
        traceId: response?.traceId,
        componentProps: {
          title: 'errors:notification.contactUs.title',
        },
      }]));
    }),
  )),
);
