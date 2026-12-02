import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/cms';
import * as searchApi from 'api/search';
import { throwError } from 'rxjs';
import { ERROR_TYPE } from '#shared/types/common';
import {
  searchPageEpic,
  searchPageLoadMoreEpic,
  getArticlesEpic,
  getArticleByIdEpic,
  getArticlesPaginatedEpic,
  getGuidesEpic,
  getGuideByIdEpic,
  getGuidesPaginatedEpic,
  getPublicPageEpic,
  getRelatedArticlesEpic,
  getGlobalContentSettingsEpic,
  getTermsAndConditionsEpic,
  getServicesEpic,
  getServiceByIdEpic,
  searchCmsContentEpic,
  getHeaderEpic,
  getFooterEpic,
  getServiceCatalogEpic,
  getBusinessEventsEpic,
  getServiceCategoriesEpic,
  getServiceProvidersEpic,
  getGroupServicesEpic,
  getMyDataEpic,
  getAiChatContentEpic,
} from '../operations';
import {
  getArticlesRequest,
  getArticlesSuccess,
  getArticlesError,
  getArticleByIdRequest,
  getArticleByIdSuccess,
  getArticleByIdError,
  getArticlesPaginatedRequest,
  getArticlesPaginatedSuccess,
  getArticlesPaginatedError,
  getGuidesRequest,
  getGuidesSuccess,
  getGuidesError,
  getGuideByIdRequest,
  getGuideByIdSuccess,
  getGuideByIdError,
  getGuidesPaginatedRequest,
  getGuidesPaginatedSuccess,
  getGuidesPaginatedError,
  getPublicPageRequest,
  getPublicPageSuccess,
  getPublicPageError,
  getRelatedArticlesRequest,
  getRelatedArticlesSuccess,
  getRelatedArticlesError,
  getGlobalContentSettingsRequest,
  getGlobalContentSettingsSuccess,
  getGlobalContentSettingsError,
  getTermsAndConditionsRequest,
  getTermsAndConditionsSuccess,
  getTermsAndConditionsError,
  getServicesRequest,
  getServicesSuccess,
  getServicesError,
  getServiceByIdRequest,
  getServiceByIdSuccess,
  getServiceByIdError,
  searchCmsContentRequest,
  searchCmsContentSuccess,
  searchCmsContentError,
  searchPageRequest,
  searchPageError,
  searchPageLoadMoreRequest,
  searchPageLoadMoreError,
  getHeaderRequest,
  getHeaderSuccess,
  getHeaderError,
  getFooterRequest,
  getFooterSuccess,
  getFooterError,
  getServiceCatalogRequest,
  getServiceCatalogSuccess,
  getServiceCatalogError,
  getBusinessEventsRequest,
  getBusinessEventsSuccess,
  getBusinessEventsError,
  getServiceCategoriesRequest,
  getServiceCategoriesSuccess,
  getServiceCategoriesError,
  getServiceProvidersRequest,
  getServiceProvidersSuccess,
  getServiceProvidersError,
  getGroupServicesRequest,
  getGroupServicesSuccess,
  getGroupServicesError,
  getMyDataRequest,
  getMyDataSuccess,
  getMyDataError,
  getAiChatContentRequest,
  getAiChatContentSuccess,
  getAiChatContentError,
} from '../slice';

vi.mock('api/search', async (importOriginal) => {
  const actual = await importOriginal<typeof import('api/search')>();
  return { ...actual, searchPageContent: vi.fn() };
});

vi.mock('api/cms', () => ({
  getArticles: vi.fn(),
  getArticleById: vi.fn(),
  getGuides: vi.fn(),
  getGuideById: vi.fn(),
  getGuidesPaginated: vi.fn(),
  getPublicPage: vi.fn(),
  getRelatedArticles: vi.fn(),
  getGlobalContentSettings: vi.fn(),
  getTermsAndConditions: vi.fn(),
  getServices: vi.fn(),
  getServiceById: vi.fn(),
  searchCmsContent: vi.fn(),
  getHeader: vi.fn(),
  getFooter: vi.fn(),
  getServiceCatalog: vi.fn(),
  getBusinessEvents: vi.fn(),
  getServiceCategories: vi.fn(),
  getServiceProviders: vi.fn(),
  getMyData: vi.fn(),
  getAiChatContent: vi.fn(),
}));

let testScheduler: TestScheduler;

type EpicCase = {
  name: string;
  epic: (action$: any) => any;
  apiFn: keyof typeof api;
  request: { type: string };
  success: { type: string };
  error: { type: string };
  payload?: unknown;
  // true when the epic maps response.data, false when it maps the whole response
  wrapData: boolean;
  customMockResponse?: any;
  customExpectedPayload?: any;
};

const epicCases: EpicCase[] = [
  {
    name: 'getArticlesEpic', epic: getArticlesEpic, apiFn: 'getArticles', request: getArticlesRequest, success: getArticlesSuccess, error: getArticlesError, wrapData: true,
  },
  {
    name: 'getArticleByIdEpic', epic: getArticleByIdEpic, apiFn: 'getArticleById', request: getArticleByIdRequest, success: getArticleByIdSuccess, error: getArticleByIdError, payload: 'article-1', wrapData: true,
  },
  {
    name: 'getArticlesPaginatedEpic', epic: getArticlesPaginatedEpic, apiFn: 'getArticles', request: getArticlesPaginatedRequest, success: getArticlesPaginatedSuccess, error: getArticlesPaginatedError, payload: { page: 1 }, wrapData: false,
  },
  {
    name: 'getGuidesEpic', epic: getGuidesEpic, apiFn: 'getGuides', request: getGuidesRequest, success: getGuidesSuccess, error: getGuidesError, wrapData: true,
  },
  {
    name: 'getGuideByIdEpic', epic: getGuideByIdEpic, apiFn: 'getGuideById', request: getGuideByIdRequest, success: getGuideByIdSuccess, error: getGuideByIdError, payload: 'guide-1', wrapData: true,
  },
  {
    name: 'getGuidesPaginatedEpic', epic: getGuidesPaginatedEpic, apiFn: 'getGuidesPaginated', request: getGuidesPaginatedRequest, success: getGuidesPaginatedSuccess, error: getGuidesPaginatedError, payload: { page: 2 }, wrapData: false,
  },
  {
    name: 'getPublicPageEpic', epic: getPublicPageEpic, apiFn: 'getPublicPage', request: getPublicPageRequest, success: getPublicPageSuccess, error: getPublicPageError, wrapData: true,
  },
  {
    name: 'getRelatedArticlesEpic', epic: getRelatedArticlesEpic, apiFn: 'getRelatedArticles', request: getRelatedArticlesRequest, success: getRelatedArticlesSuccess, error: getRelatedArticlesError, payload: 'article-1', wrapData: true,
  },
  {
    name: 'getGlobalContentSettingsEpic', epic: getGlobalContentSettingsEpic, apiFn: 'getGlobalContentSettings', request: getGlobalContentSettingsRequest, success: getGlobalContentSettingsSuccess, error: getGlobalContentSettingsError, wrapData: true,
  },
  {
    name: 'getTermsAndConditionsEpic', epic: getTermsAndConditionsEpic, apiFn: 'getTermsAndConditions', request: getTermsAndConditionsRequest, success: getTermsAndConditionsSuccess, error: getTermsAndConditionsError, wrapData: true,
  },
  {
    name: 'getServicesEpic', epic: getServicesEpic, apiFn: 'getServices', request: getServicesRequest, success: getServicesSuccess, error: getServicesError, wrapData: true,
  },
  {
    name: 'getServiceByIdEpic', epic: getServiceByIdEpic, apiFn: 'getServiceById', request: getServiceByIdRequest, success: getServiceByIdSuccess, error: getServiceByIdError, payload: 'service-1', wrapData: true,
  },
  {
    name: 'getHeaderEpic', epic: getHeaderEpic, apiFn: 'getHeader', request: getHeaderRequest, success: getHeaderSuccess, error: getHeaderError, wrapData: true,
  },
  {
    name: 'getFooterEpic', epic: getFooterEpic, apiFn: 'getFooter', request: getFooterRequest, success: getFooterSuccess, error: getFooterError, wrapData: true,
  },
  {
    name: 'getServiceCatalogEpic', epic: getServiceCatalogEpic, apiFn: 'getServiceCatalog', request: getServiceCatalogRequest, success: getServiceCatalogSuccess, error: getServiceCatalogError, wrapData: true,
  },
  {
    name: 'getBusinessEventsEpic', epic: getBusinessEventsEpic, apiFn: 'getBusinessEvents', request: getBusinessEventsRequest, success: getBusinessEventsSuccess, error: getBusinessEventsError, wrapData: true,
  },
  {
    name: 'getServiceCategoriesEpic', epic: getServiceCategoriesEpic, apiFn: 'getServiceCategories', request: getServiceCategoriesRequest, success: getServiceCategoriesSuccess, error: getServiceCategoriesError, wrapData: true,
  },
  {
    name: 'getServiceProvidersEpic', epic: getServiceProvidersEpic, apiFn: 'getServiceProviders', request: getServiceProvidersRequest, success: getServiceProvidersSuccess, error: getServiceProvidersError, payload: { page: 1 }, wrapData: false,
  },
  {
    name: 'getGroupServicesEpic', epic: getGroupServicesEpic, apiFn: 'getServices', request: getGroupServicesRequest, success: getGroupServicesSuccess, error: getGroupServicesError, payload: { group: 'g1' }, wrapData: false,
  },
  {
    name: 'getMyDataEpic', epic: getMyDataEpic, apiFn: 'getMyData', request: getMyDataRequest, success: getMyDataSuccess, error: getMyDataError, wrapData: true,
  },
];

describe('cmsContent operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  epicCases.forEach(({
    name, epic, apiFn, request, success, error, payload, wrapData, customMockResponse, customExpectedPayload,
  }) => {
    const apiMock = vi.mocked(api[apiFn]) as ReturnType<typeof vi.fn>;
    const mockData = { id: 1, documentId: 'doc-1' };
    const mockResponse = customMockResponse ?? (wrapData ? { data: mockData } : { data: [mockData], meta: { pagination: { page: 1 } } });
    const expectedPayload = customExpectedPayload ?? (wrapData ? mockData : mockResponse);

    describe(name, () => {
      it('dispatches success action with response payload', () => {
        testScheduler.run(({ hot, cold, expectObservable }) => {
          apiMock.mockReturnValue(cold('--a', {
            a: { response: mockResponse } as any,
          }));
          const action$ = hot('-a', {
            a: { type: request.type, payload },
          }) as any;

          expectObservable(epic(action$)).toBe('---a', {
            a: { type: success.type, payload: expectedPayload },
          });
        });
      });

      it('dispatches error action with notification props on generic failure', () => {
        testScheduler.run(({ hot, expectObservable }) => {
          apiMock.mockImplementation(() => throwError(() => new Error('api error')));
          const action$ = hot('-a', {
            a: { type: request.type, payload },
          }) as any;

          expectObservable(epic(action$)).toBe('-a', {
            a: {
              type: error.type,
              payload: expect.objectContaining({ type: ERROR_TYPE.NOTIFICATION }),
            },
          });
        });
      });
    });
  });

  describe('handleCmsContentError branches', () => {
    const getArticlesMock = vi.mocked(api.getArticles);

    it('dispatches critical error props for 5xx responses', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getArticlesMock.mockImplementation(() => throwError(() => ({ status: 500 })) as any);
        const action$ = hot('-a', { a: { type: getArticlesRequest.type } }) as any;

        expectObservable(getArticlesEpic(action$)).toBe('-a', {
          a: {
            type: getArticlesError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.CRITICAL }),
          },
        });
      });
    });

    it('dispatches critical error props for status 0 responses', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getArticlesMock.mockImplementation(() => throwError(() => ({ status: 0 })) as any);
        const action$ = hot('-a', { a: { type: getArticlesRequest.type } }) as any;

        expectObservable(getArticlesEpic(action$)).toBe('-a', {
          a: {
            type: getArticlesError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.CRITICAL }),
          },
        });
      });
    });

    it('passes the server response through for 4xx responses', () => {
      const serverResponse = { status: 404, message: 'not found' };
      testScheduler.run(({ hot, expectObservable }) => {
        getArticlesMock.mockImplementation(() => throwError(() => serverResponse) as any);
        const action$ = hot('-a', { a: { type: getArticlesRequest.type } }) as any;

        expectObservable(getArticlesEpic(action$)).toBe('-a', {
          a: { type: getArticlesError.type, payload: serverResponse },
        });
      });
    });
  });

  describe('cabinet CMS shell requests', () => {
    const shellRequests = [
      {
        name: 'header',
        epic: getHeaderEpic,
        apiMock: vi.mocked(api.getHeader),
        request: getHeaderRequest,
        error: getHeaderError,
      },
      {
        name: 'footer',
        epic: getFooterEpic,
        apiMock: vi.mocked(api.getFooter),
        request: getFooterRequest,
        error: getFooterError,
      },
      {
        name: 'global content settings',
        epic: getGlobalContentSettingsEpic,
        apiMock: vi.mocked(api.getGlobalContentSettings),
        request: getGlobalContentSettingsRequest,
        error: getGlobalContentSettingsError,
      },
    ];

    shellRequests.forEach(({
      name, epic, apiMock, request, error,
    }) => {
      it(`dispatches a notification error when ${name} fails in cabinet mode`, () => {
        testScheduler.run(({ hot, expectObservable }) => {
          apiMock.mockImplementation(() => throwError(() => ({ status: 503 })) as any);
          const action$ = hot('-a', {
            a: request(ERROR_TYPE.NOTIFICATION),
          }) as any;

          expectObservable(epic(action$)).toBe('-a', {
            a: {
              type: error.type,
              payload: expect.objectContaining({ type: ERROR_TYPE.NOTIFICATION }),
            },
          });
        });
      });
    });

    it('keeps critical errors for header failures in public mode', () => {
      const headerMock = vi.mocked(api.getHeader);
      testScheduler.run(({ hot, expectObservable }) => {
        headerMock.mockImplementation(() => throwError(() => ({ status: 503 })) as any);
        const action$ = hot('-a', { a: getHeaderRequest() }) as any;

        expectObservable(getHeaderEpic(action$)).toBe('-a', {
          a: {
            type: getHeaderError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.CRITICAL }),
          },
        });
      });
    });
  });

  describe('getAiChatContentEpic', () => {
    const aiChatContentMock = vi.mocked(api.getAiChatContent);

    it('dispatches the texts on success', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        const data = { id: 1, documentId: 'doc-1', title: 'Helper' };
        aiChatContentMock.mockReturnValue(cold('--a', { a: { response: { data } } as any }));
        const action$ = hot('-a', { a: getAiChatContentRequest() }) as any;

        expectObservable(getAiChatContentEpic(action$)).toBe('---a', {
          a: getAiChatContentSuccess(data as any),
        });
      });
    });

    it('fails silently, without a notification, so the chat is not shown', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        aiChatContentMock.mockImplementation(() => throwError(() => ({ status: 503 })) as any);
        const action$ = hot('-a', { a: getAiChatContentRequest() }) as any;

        expectObservable(getAiChatContentEpic(action$)).toBe('-a', {
          a: {
            type: getAiChatContentError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.COMPONENT }),
          },
        });
      });
    });
  });

  describe('searchPageEpic', () => {
    const searchPageContentMock = vi.mocked(searchApi.searchPageContent);
    const payload = { query: 'license', type: 'all', published: 'all' } as any;

    it('dispatches a notification error for 429 rate-limit responses', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        searchPageContentMock.mockImplementation(() => throwError(() => ({ status: 429 })) as any);
        const action$ = hot('-a', { a: { type: searchPageRequest.type, payload } }) as any;

        expectObservable(searchPageEpic(action$)).toBe('-a', {
          a: {
            type: searchPageError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.NOTIFICATION }),
          },
        });
      });
    });

    it('dispatches a critical error for 5xx responses (scoped page error)', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        searchPageContentMock.mockImplementation(() => throwError(() => ({ status: 500 })) as any);
        const action$ = hot('-a', { a: { type: searchPageRequest.type, payload } }) as any;

        expectObservable(searchPageEpic(action$)).toBe('-a', {
          a: {
            type: searchPageError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.CRITICAL }),
          },
        });
      });
    });
  });

  describe('searchPageLoadMoreEpic', () => {
    const searchPageContentMock = vi.mocked(searchApi.searchPageContent);
    const payload = { query: 'license', type: 'all', published: 'all' } as any;

    it('dispatches a notification error when "show more" fails (CMS down)', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        searchPageContentMock.mockImplementation(() => throwError(() => ({ status: 500 })) as any);
        const action$ = hot('-a', { a: { type: searchPageLoadMoreRequest.type, payload } }) as any;

        expectObservable(searchPageLoadMoreEpic(action$)).toBe('-a', {
          a: {
            type: searchPageLoadMoreError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.NOTIFICATION }),
          },
        });
      });
    });
  });

  describe('searchCmsContentEpic', () => {
    const searchMock = vi.mocked(api.searchCmsContent);
    const query = 'search text';
    const mockResponse = { articles: [], services: [] };

    it('dispatches searchCmsContentSuccess with the whole response', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        searchMock.mockReturnValue(cold('--a', {
          a: { response: mockResponse } as any,
        }));
        const action$ = hot('-a', {
          a: { type: searchCmsContentRequest.type, payload: query },
        }) as any;

        expectObservable(searchCmsContentEpic(action$)).toBe('---a', {
          a: { type: searchCmsContentSuccess.type, payload: mockResponse },
        });
      });
    });

    it('dispatches component error props for 5xx responses', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        searchMock.mockImplementation(() => throwError(() => ({ status: 503 })) as any);
        const action$ = hot('-a', {
          a: { type: searchCmsContentRequest.type, payload: query },
        }) as any;

        expectObservable(searchCmsContentEpic(action$)).toBe('-a', {
          a: {
            type: searchCmsContentError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.COMPONENT }),
          },
        });
      });
    });

    it('passes the server response through for 4xx responses', () => {
      const serverResponse = { status: 400, message: 'bad request' };
      testScheduler.run(({ hot, expectObservable }) => {
        searchMock.mockImplementation(() => throwError(() => serverResponse) as any);
        const action$ = hot('-a', {
          a: { type: searchCmsContentRequest.type, payload: query },
        }) as any;

        expectObservable(searchCmsContentEpic(action$)).toBe('-a', {
          a: { type: searchCmsContentError.type, payload: serverResponse },
        });
      });
    });

    it('dispatches notification error props on generic failure', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        searchMock.mockImplementation(() => throwError(() => new Error('api error')));
        const action$ = hot('-a', {
          a: { type: searchCmsContentRequest.type, payload: query },
        }) as any;

        expectObservable(searchCmsContentEpic(action$)).toBe('-a', {
          a: {
            type: searchCmsContentError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.NOTIFICATION }),
          },
        });
      });
    });
  });
});
