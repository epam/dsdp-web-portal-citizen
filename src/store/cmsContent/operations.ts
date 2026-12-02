import { Action, ActionCreatorWithPayload } from '@reduxjs/toolkit';
import {
  catchError as rxjsCatchError, map, Observable, of, switchMap, takeUntil,
} from 'rxjs';
import { AjaxError, AjaxResponse } from 'rxjs/ajax';
import { filter } from 'rxjs/operators';
import { ofType } from 'redux-observable';
import * as api from 'api/cms';
import * as searchApi from 'api/search';
import type {
  SearchPageResponse, SearchResultItem, SearchServiceResponse, SearchServiceResultItem,
} from 'api/search';
import i18n from 'localization';
import { ERROR_TYPE, ErrorInfo } from '#shared/types/common';
import {
  catchError, getComponentErrorProps, getCriticalErrorProps, getNotificationErrorProps,
} from '#shared/utils/apiHelpers';
import {
  rateLimitNotificationErrorProps, dataLoadNotificationErrorProps, notFoundPublicErrorProps,
} from 'constants/errorProps';

import {
  getArticleByIdSuccess,
  getArticleByIdError,
  getArticleByIdRequest,
  getArticlesError,
  getArticlesRequest,
  getArticlesSuccess,
  getArticlesPaginatedError,
  getArticlesPaginatedRequest,
  getArticlesPaginatedSuccess,
  getGuidesError,
  getGuidesRequest,
  getGuidesSuccess,
  getGuideByIdError,
  getGuideByIdRequest,
  getGuideByIdSuccess,
  getGuidesPaginatedError,
  getGuidesPaginatedRequest,
  getGuidesPaginatedSuccess,
  getRelatedArticlesError,
  getRelatedArticlesRequest,
  getRelatedArticlesSuccess,
  getPublicPageError,
  getPublicPageRequest,
  getPublicPageSuccess,
  getServiceByIdError,
  getServiceByIdRequest,
  getServiceByIdSuccess,
  getServicesError,
  getServicesRequest,
  getServicesSuccess,
  getGlobalContentSettingsError,
  getGlobalContentSettingsRequest,
  getGlobalContentSettingsSuccess,
  searchCmsContentError,
  searchCmsContentRequest,
  searchCmsContentSuccess,
  searchPageError,
  searchPageLoadMoreRequest,
  searchPageLoadMoreSuccess,
  searchPageLoadMoreError,
  searchPageRequest,
  searchPageSuccess,
  getHeaderError,
  getHeaderRequest,
  getHeaderSuccess,
  getSignInModalError,
  getSignInModalRequest,
  getSignInModalSuccess,
  getAiChatContentError,
  getAiChatContentRequest,
  getAiChatContentSuccess,
  getFooterError,
  getFooterRequest,
  getFooterSuccess,
  getServiceCatalogError,
  getServiceCatalogRequest,
  getServiceCatalogSuccess,
  getBusinessEventsError,
  getBusinessEventsRequest,
  getBusinessEventsSuccess,
  getServiceCategoriesError,
  getServiceCategoriesRequest,
  getServiceCategoriesSuccess,
  getServiceProvidersError,
  getServiceProvidersRequest,
  getServiceProvidersSuccess,
  getGroupServicesError,
  getGroupServicesRequest,
  getGroupServicesSuccess,
  getMyDataError,
  getMyDataRequest,
  getMyDataSuccess,
  getTermsAndConditionsError,
  getTermsAndConditionsRequest,
  getTermsAndConditionsSuccess,
  getAboutUsError,
  getAboutUsRequest,
  getAboutUsSuccess,
  CmsErrorMode,
} from './slice';

function handleCmsContentError(
  serverResponse: AjaxError,
  errorAction: ActionCreatorWithPayload<ErrorInfo>,
): Observable<Action> {
  const { status } = serverResponse;

  let payload: ErrorInfo;
  if (status >= 500 || !serverResponse || status === 0) {
    payload = getCriticalErrorProps({ serverResponse, i18n });
  } else if (typeof status === 'number') {
    payload = serverResponse;
  } else {
    payload = getNotificationErrorProps(serverResponse as unknown as AjaxResponse<unknown>);
  }

  return of(errorAction(payload));
}

function handleCmsShellError(
  serverResponse: AjaxError,
  errorAction: ActionCreatorWithPayload<ErrorInfo>,
  errorMode: CmsErrorMode,
): Observable<Action> {
  if (errorMode === ERROR_TYPE.NOTIFICATION) {
    return of(errorAction(
      getNotificationErrorProps(serverResponse as unknown as AjaxResponse<unknown>),
    ));
  }

  return handleCmsContentError(serverResponse, errorAction);
}

const RATE_LIMIT_STATUS = 429;

function handleSearchPageError(serverResponse: AjaxError): Observable<Action> {
  if (serverResponse?.status === RATE_LIMIT_STATUS) {
    return of(searchPageError(rateLimitNotificationErrorProps()));
  }
  return handleCmsContentError(serverResponse, searchPageError);
}

const NOT_FOUND_STATUS = 404;

function handleCmsEntityError(
  serverResponse: AjaxError,
  errorAction: ActionCreatorWithPayload<ErrorInfo>,
): Observable<Action> {
  if (serverResponse?.status === NOT_FOUND_STATUS) {
    return of(errorAction(notFoundPublicErrorProps()));
  }

  return handleCmsContentError(serverResponse, errorAction);
}

function handleSearchCmsContentError(serverResponse: AjaxError): Observable<Action> {
  const { status } = serverResponse;

  let payload: ErrorInfo;
  if (status >= 500 || !serverResponse || status === 0) {
    payload = getComponentErrorProps({ serverResponse, i18n });
  } else if (typeof status === 'number') {
    payload = serverResponse;
  } else {
    payload = getNotificationErrorProps(serverResponse as unknown as AjaxResponse<unknown>);
  }

  return of(searchCmsContentError(payload));
}

export const getArticlesEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    ofType(getArticlesRequest),
    switchMap(() => api.getArticles().pipe(
      map(({ response }) => getArticlesSuccess(response.data)),
      catchError((error: AjaxError) => handleCmsContentError(error, getArticlesError)),
    )),
  );
};

export const getGuidesEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    ofType(getGuidesRequest),
    switchMap(() => api.getGuides().pipe(
      map(({ response }) => getGuidesSuccess(response.data)),
      catchError((error: AjaxError) => handleCmsContentError(error, getGuidesError)),
    )),
  );
};

export const getPublicPageEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    ofType(getPublicPageRequest),
    switchMap(() => api.getPublicPage().pipe(
      map(({ response }) => getPublicPageSuccess(response.data)),
      catchError((error: AjaxError) => handleCmsContentError(error, getPublicPageError)),
    )),
  );
};

export const getServicesEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    ofType(getServicesRequest),
    switchMap(() => api.getServices().pipe(
      map(({ response }) => getServicesSuccess(
        response.data,
      )),
      catchError((error: AjaxError) => handleCmsContentError(error, getServicesError)),
    )),
  );
};

export const getServiceByIdEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getServiceByIdRequest.match),
    switchMap(({ payload }) => api.getServiceById(payload).pipe(
      map(({ response }) => getServiceByIdSuccess(response.data)),
      catchError((error: AjaxError) => handleCmsEntityError(error, getServiceByIdError)),
    )),
  );
};

export const getArticleByIdEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getArticleByIdRequest.match),
    switchMap(({ payload }) => api.getArticleById(payload).pipe(
      map(({ response }) => getArticleByIdSuccess(response.data)),
      catchError((error: AjaxError) => handleCmsEntityError(error, getArticleByIdError)),
    )),
  );
};

export const searchCmsContentEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(searchCmsContentRequest.match),
    switchMap(({ payload }) => api.searchCmsContent(payload).pipe(
      map(({ response }) => searchCmsContentSuccess(response)),
      catchError((error: AjaxError) => handleSearchCmsContentError(error)),
    )),
  );
};

// The search template uses no_match_size, so summary/content highlight entries exist
// even without a match. Snippet priority: matched summary, then matched content,
// then the plain summary fallback (covers title-only matches).
function pickDescription(highlights: SearchServiceResultItem['highlights']): string {
  const summary = highlights?.summary?.[0];
  const content = highlights?.content?.[0];
  const hasMark = (fragment?: string) => !!fragment?.includes('<mark>');
  if (hasMark(summary)) return summary as string;
  if (hasMark(content)) return content as string;
  return summary ?? content ?? '';
}

function transformSearchResponse(
  raw: SearchServiceResponse,
  typeFilter: string | undefined,
): SearchPageResponse {
  const items = raw.result?.items ?? [];

  // Preserve the relevance order from the search-service; each item carries its own `type`.
  const mapped: SearchResultItem[] = items.map((item) => ({
    documentId: item.documentId,
    // Prefer the highlighted title so fuzzy matches (e.g. 'applx' -> 'Apply') keep their <mark>s.
    title: item.highlights?.title?.[0] ?? item.title,
    description: pickDescription(item.highlights),
    type: item.type,
    category: null,
    publishedAt: null,
    url: null,
  }));

  // Type filtering is applied server-side via `contentType`; this is a defensive guard.
  const filtered = typeFilter && typeFilter !== 'all'
    ? mapped.filter((item) => item.type === typeFilter)
    : mapped;

  // The service returns a non-null searchAfter even on the last page; a partial
  // page (fewer than SEARCH_PAGE_SIZE raw items) means there is nothing after it.
  const isLastPage = items.length < searchApi.SEARCH_PAGE_SIZE;

  return {
    items: filtered,
    searchAfter: isLastPage ? null : (raw.result?.searchAfter ?? null),
  };
}

export const searchPageEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(searchPageRequest.match),
    switchMap(({ payload }) => searchApi.searchPageContent(payload).pipe(
      map(({ response }) => searchPageSuccess(
        transformSearchResponse(response as unknown as SearchServiceResponse, payload.type),
      )),
      rxjsCatchError((error: AjaxError) => handleSearchPageError(error)),
    )),
  );
};

export const searchPageLoadMoreEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(searchPageLoadMoreRequest.match),
    switchMap(({ payload }) => searchApi.searchPageContent(payload).pipe(
      takeUntil(action$.pipe(filter(searchPageRequest.match))),
      map(({ response }) => searchPageLoadMoreSuccess(
        transformSearchResponse(response as unknown as SearchServiceResponse, payload.type),
      )),
      rxjsCatchError(() => of(searchPageLoadMoreError(dataLoadNotificationErrorProps()))),
    )),
  );
};

export const getRelatedArticlesEpic = (
  action$: Observable<Action>,
) => {
  return action$.pipe(
    filter(getRelatedArticlesRequest.match),
    switchMap(({ payload }) => api.getRelatedArticles(payload).pipe(
      map(({ response }) => getRelatedArticlesSuccess(response.data)),
      catchError((error: AjaxError) => handleCmsContentError(error, getRelatedArticlesError)),
    )),
  );
};

export const getGlobalContentSettingsEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getGlobalContentSettingsRequest.match),
  switchMap(({ payload }) => api.getGlobalContentSettings().pipe(
    map(({ response }) => getGlobalContentSettingsSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsShellError(
      error,
      getGlobalContentSettingsError,
      payload?.errorMode ?? ERROR_TYPE.CRITICAL,
    )),
  )),
);

export const getGuideByIdEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getGuideByIdRequest.match),
  switchMap(({ payload }) => api.getGuideById(payload).pipe(
    map(({ response }) => getGuideByIdSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsEntityError(error, getGuideByIdError)),
  )),
);

export const getGuidesPaginatedEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getGuidesPaginatedRequest.match),
  switchMap(({ payload }) => api.getGuidesPaginated(payload).pipe(
    map(({ response }) => getGuidesPaginatedSuccess(response)),
    catchError((error: AjaxError) => handleCmsContentError(error, getGuidesPaginatedError)),
  )),
);

export const getArticlesPaginatedEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getArticlesPaginatedRequest.match),
  switchMap(({ payload }) => api.getArticles(payload).pipe(
    map(({ response }) => getArticlesPaginatedSuccess(response)),
    catchError((serverResponse) => handleCmsContentError(serverResponse, getArticlesPaginatedError)),
  )),
);

export const getHeaderEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getHeaderRequest.match),
  switchMap(({ payload }) => api.getHeader().pipe(
    map(({ response }) => getHeaderSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsShellError(
      error,
      getHeaderError,
      payload?.errorMode ?? ERROR_TYPE.CRITICAL,
    )),
  )),
);

// The modal is optional: when its content cannot be loaded the header falls back to signing in directly,
// so the failure is reported as a notification instead of blocking the page
export const getSignInModalEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getSignInModalRequest.match),
  switchMap(() => api.getSignInModal().pipe(
    map(({ response }) => getSignInModalSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsShellError(error, getSignInModalError, ERROR_TYPE.NOTIFICATION)),
  )),
);

// Without its texts the chat is simply not shown, so a failure is silent (a component error, not a notification)
export const getAiChatContentEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getAiChatContentRequest.match),
  switchMap(() => api.getAiChatContent().pipe(
    map(({ response }) => getAiChatContentSuccess(response.data)),
    rxjsCatchError((serverResponse: AjaxError) => of(
      getAiChatContentError(getComponentErrorProps({ serverResponse, i18n })),
    )),
  )),
);

export const getFooterEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getFooterRequest.match),
  switchMap(({ payload }) => api.getFooter().pipe(
    map(({ response }) => getFooterSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsShellError(
      error,
      getFooterError,
      payload?.errorMode ?? ERROR_TYPE.CRITICAL,
    )),
  )),
);

export const getServiceCatalogEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getServiceCatalogRequest.match),
  switchMap(() => api.getServiceCatalog().pipe(
    map(({ response }) => getServiceCatalogSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsContentError(error, getServiceCatalogError)),
  )),
);

export const getBusinessEventsEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getBusinessEventsRequest.match),
  switchMap(() => api.getBusinessEvents().pipe(
    map(({ response }) => getBusinessEventsSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsContentError(error, getBusinessEventsError)),
  )),
);

export const getServiceCategoriesEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getServiceCategoriesRequest.match),
  switchMap(() => api.getServiceCategories().pipe(
    map(({ response }) => getServiceCategoriesSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsContentError(error, getServiceCategoriesError)),
  )),
);

export const getServiceProvidersEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getServiceProvidersRequest.match),
  switchMap(({ payload }) => api.getServiceProviders(payload).pipe(
    map(({ response }) => getServiceProvidersSuccess(response)),
    catchError((error: AjaxError) => handleCmsContentError(error, getServiceProvidersError)),
  )),
);

export const getGroupServicesEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getGroupServicesRequest.match),
  switchMap(({ payload }) => api.getServices(payload).pipe(
    map(({ response }) => getGroupServicesSuccess(response)),
    catchError((error: AjaxError) => handleCmsContentError(error, getGroupServicesError)),
  )),
);

export const getMyDataEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getMyDataRequest.match),
  switchMap(() => api.getMyData().pipe(
    map(({ response }) => getMyDataSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsContentError(error, getMyDataError)),
  )),
);

export const getTermsAndConditionsEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getTermsAndConditionsRequest.match),
  switchMap(() => api.getTermsAndConditions().pipe(
    map(({ response }) => getTermsAndConditionsSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsContentError(error, getTermsAndConditionsError)),
  )),
);

export const getAboutUsEpic = (
  action$: Observable<Action>,
) => action$.pipe(
  filter(getAboutUsRequest.match),
  switchMap(() => api.getAboutUs().pipe(
    map(({ response }) => getAboutUsSuccess(response.data)),
    catchError((error: AjaxError) => handleCmsContentError(error, getAboutUsError)),
  )),
);
