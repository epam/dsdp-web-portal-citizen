import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  AboutUs,
  Article, BusinessEvent, CmsSocialLink, CmsResponse, CmsSearchResponse, DigitalService,
  DigitalServiceDetails, FooterData, GetServicesParams, GlobalContentSettings, Guide, GuideDetails, PublicPage,
  ServiceCatalog, ServiceCategory, ServiceProvider, CmsHeader, CmsSignInModal, MyData, TermsAndConditions,
  CmsAiChatContent,
} from 'api/cms';
import type { SearchPageRequestPayload, SearchPageResponse } from 'api/search';
import { ERROR_TYPE, ErrorInfo } from '#shared/types/common';

const ACTION_PREFIX = 'cmsContent';

export type CmsErrorMode = ERROR_TYPE.CRITICAL | ERROR_TYPE.NOTIFICATION;

export interface ArticlesPagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface CmsSection<T> {
  title?: string;
  category?: string;
  description?: string;
  items: T[];
  topItem?: T;
}

export interface CmsContentState {
  guides: CmsSection<Guide>,
  guidesPagination: ArticlesPagination | null,
  currentGuide: GuideDetails | null,
  services: CmsSection<DigitalService>,
  articles: CmsSection<Article>,
  articlesPagination: ArticlesPagination | null,
  currentArticle: Article | null,
  currentService: DigitalServiceDetails | null,
  searchResults: CmsSearchResponse['result'] | null,
  searchPage: SearchPageResponse | null,
  relatedArticles: Array<Article>,
  globalContentSettings: GlobalContentSettings | null,
  header: CmsHeader | null,
  signInModal: CmsSignInModal | null,
  aiChatContent: CmsAiChatContent | null,
  socialLinks: CmsSocialLink[] | null,
  publicPage: PublicPage | null,
  footerData: FooterData | null,
  serviceCatalog: ServiceCatalog | null,
  businessEvents: BusinessEvent[],
  serviceCategories: ServiceCategory[],
  serviceProviders: ServiceProvider[],
  serviceProvidersPagination: ArticlesPagination | null,
  groupServices: DigitalService[],
  groupServicesPagination: ArticlesPagination | null,
  myData: MyData | null,
  termsAndConditions: TermsAndConditions | null,
  aboutUs: AboutUs | null,
}
const initialState: CmsContentState = {
  guides: { items: [] },
  guidesPagination: null,
  currentGuide: null,
  services: { items: [] },
  articles: { items: [] },
  articlesPagination: null,
  currentArticle: null,
  currentService: null,
  searchResults: null,
  searchPage: null,
  relatedArticles: [],
  globalContentSettings: null,
  socialLinks: null,
  publicPage: null,
  footerData: null,
  header: null,
  signInModal: null,
  aiChatContent: null,
  serviceCatalog: null,
  businessEvents: [],
  serviceCategories: [],
  serviceProviders: [],
  serviceProvidersPagination: null,
  groupServices: [],
  groupServicesPagination: null,
  myData: null,
  termsAndConditions: null,
  aboutUs: null,
};

export const getGuidesRequest = createAction(`${ACTION_PREFIX}/getGuidesRequest`);
export const getGuidesError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getGuidesError`);
export const getGuidesPaginatedRequest = createAction<{
  page: number; pageSize: number; filter?: string; excludeDocumentId?: string }>(
  `${ACTION_PREFIX}/getGuidesPaginatedRequest`,
);
export const getGuideByIdRequest = createAction<string>(`${ACTION_PREFIX}/getGuideByIdRequest`);
export const getGuideByIdError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getGuideByIdError`);
export const getGuidesPaginatedError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getGuidesPaginatedError`);
export const getPublicPageRequest = createAction(`${ACTION_PREFIX}/getPublicPageRequest`);
export const getPublicPageError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getPublicPageError`);
export const getServicesRequest = createAction(`${ACTION_PREFIX}/getServicesRequest`);
export const getServicesError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getServicesError`);
export const getArticlesRequest = createAction(`${ACTION_PREFIX}/getArticlesRequest`);
export const getArticlesError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getArticlesError`);
export const getServiceByIdRequest = createAction<string>(
  `${ACTION_PREFIX}/getServiceByIdRequest`,
);
export const getServiceByIdError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getServiceByIdError`);
export const getArticleByIdRequest = createAction<string>(
  `${ACTION_PREFIX}/getArticleByIdRequest`,
);
export const getArticleByIdError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getArticleByIdError`);
export const searchCmsContentRequest = createAction<string>(`${ACTION_PREFIX}/searchCmsContentRequest`);
export const searchCmsContentError = createAction<ErrorInfo>(`${ACTION_PREFIX}/searchCmsContentError`);
export const searchPageRequest = createAction<SearchPageRequestPayload>(`${ACTION_PREFIX}/searchPageRequest`);
export const searchPageError = createAction<ErrorInfo>(`${ACTION_PREFIX}/searchPageError`);
// eslint-disable-next-line max-len
export const searchPageLoadMoreRequest = createAction<SearchPageRequestPayload>(`${ACTION_PREFIX}/searchPageLoadMoreRequest`);
export const searchPageLoadMoreError = createAction<ErrorInfo>(`${ACTION_PREFIX}/searchPageLoadMoreError`);
export const getRelatedArticlesRequest = createAction<string>(
  `${ACTION_PREFIX}/getRelatedArticlesRequest`,
);
export const getRelatedArticlesError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getRelatedArticlesError`);
export const getArticlesPaginatedRequest = createAction<{ page: number; pageSize: number; excludeDocumentId?: string }>(
  `${ACTION_PREFIX}/getArticlesPaginatedRequest`,
);
export const getArticlesPaginatedError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getArticlesPaginatedError`);
export const getGlobalContentSettingsRequest = createAction(
  `${ACTION_PREFIX}/getGlobalContentSettingsRequest`,
  (errorMode: CmsErrorMode = ERROR_TYPE.CRITICAL) => ({ payload: { errorMode } }),
);
export const getGlobalContentSettingsError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getGlobalContentSettingsError`);
export const getHeaderRequest = createAction(
  `${ACTION_PREFIX}/getHeaderRequest`,
  (errorMode: CmsErrorMode = ERROR_TYPE.CRITICAL) => ({ payload: { errorMode } }),
);
export const getHeaderError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getHeaderError`);
export const getSignInModalRequest = createAction(`${ACTION_PREFIX}/getSignInModalRequest`);
export const getSignInModalError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getSignInModalError`);
export const getAiChatContentRequest = createAction(`${ACTION_PREFIX}/getAiChatContentRequest`);
export const getAiChatContentError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getAiChatContentError`);
export const getFooterRequest = createAction(
  `${ACTION_PREFIX}/getFooterRequest`,
  (errorMode: CmsErrorMode = ERROR_TYPE.CRITICAL) => ({ payload: { errorMode } }),
);
export const getFooterError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getFooterError`);
export const getServiceCatalogRequest = createAction(`${ACTION_PREFIX}/getServiceCatalogRequest`);
export const getServiceCatalogError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getServiceCatalogError`);
export const getBusinessEventsRequest = createAction(`${ACTION_PREFIX}/getBusinessEventsRequest`);
export const getBusinessEventsError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getBusinessEventsError`);
export const getServiceCategoriesRequest = createAction(`${ACTION_PREFIX}/getServiceCategoriesRequest`);
export const getServiceCategoriesError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getServiceCategoriesError`);
export const getServiceProvidersRequest = createAction<{ page: number; pageSize: number }>(
  `${ACTION_PREFIX}/getServiceProvidersRequest`,
);
export const getServiceProvidersError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getServiceProvidersError`);
export const getGroupServicesRequest = createAction<GetServicesParams>(
  `${ACTION_PREFIX}/getGroupServicesRequest`,
);
export const getGroupServicesError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getGroupServicesError`);
export const getMyDataRequest = createAction(`${ACTION_PREFIX}/getMyDataRequest`);
export const getMyDataError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getMyDataError`);
export const getTermsAndConditionsRequest = createAction(`${ACTION_PREFIX}/getTermsAndConditionsRequest`);
export const getTermsAndConditionsError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getTermsAndConditionsError`);
export const getAboutUsRequest = createAction(`${ACTION_PREFIX}/getAboutUsRequest`);
export const getAboutUsError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getAboutUsError`);

const CmsContentSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getGuidesSuccess(state, action: PayloadAction<Array<Guide>>) {
      return {
        ...state,
        guides: {
          ...state.guides,
          items: action.payload,
        },
      };
    },
    getGuidesPaginatedSuccess(state, action: PayloadAction<CmsResponse<Guide[]>>) {
      return {
        ...state,
        guides: {
          ...state.guides,
          items: action.payload.data,
        },
        guidesPagination: action.payload.meta.pagination,
      };
    },
    getGuideByIdSuccess(state, action: PayloadAction<GuideDetails>) {
      return {
        ...state,
        currentGuide: action.payload,
      };
    },
    getPublicPageSuccess(state, action: PayloadAction<PublicPage>) {
      return {
        ...state,
        publicPage: action.payload,
      };
    },
    getServicesSuccess(state, action: PayloadAction<Array<DigitalService>>) {
      return {
        ...state,
        services: {
          ...state.services,
          items: action.payload,
        },
      };
    },
    getArticlesSuccess(state, action: PayloadAction<Array<Article>>) {
      return {
        ...state,
        articles: {
          ...state.articles,
          items: action.payload,
        },
      };
    },
    getServiceByIdSuccess(state, action: PayloadAction<DigitalServiceDetails>) {
      return {
        ...state,
        currentService: action.payload,
      };
    },
    getArticleByIdSuccess(state, action: PayloadAction<Article>) {
      return {
        ...state,
        currentArticle: action.payload,
      };
    },
    searchCmsContentSuccess(state, action: PayloadAction<CmsSearchResponse>) {
      return {
        ...state,
        searchResults: action.payload.result,
      };
    },
    resetSearchResults(state) {
      return {
        ...state,
        searchResults: null,
      };
    },
    searchPageSuccess(state, action: PayloadAction<SearchPageResponse>) {
      return {
        ...state,
        searchPage: action.payload,
      };
    },
    searchPageLoadMoreSuccess(state, action: PayloadAction<SearchPageResponse>) {
      return {
        ...state,
        searchPage: {
          items: [...(state.searchPage?.items ?? []), ...action.payload.items],
          searchAfter: action.payload.searchAfter,
        },
      };
    },
    getRelatedArticlesSuccess(state, action: PayloadAction<Array<Article>>) {
      return {
        ...state,
        relatedArticles: action.payload,
      };
    },
    getGlobalContentSettingsSuccess(state, action: PayloadAction<GlobalContentSettings>) {
      return {
        ...state,
        globalContentSettings: action.payload,
      };
    },
    getArticlesPaginatedSuccess(state, action: PayloadAction<CmsResponse<Article[]>>) {
      return {
        ...state,
        articles: {
          ...state.articles,
          items: action.payload.data,
        },
        articlesPagination: action.payload.meta.pagination,
      };
    },
    getHeaderSuccess(state, action: PayloadAction<CmsHeader>) {
      return {
        ...state,
        header: action.payload,
      };
    },
    getSignInModalSuccess(state, action: PayloadAction<CmsSignInModal>) {
      return {
        ...state,
        signInModal: action.payload,
      };
    },
    getAiChatContentSuccess(state, action: PayloadAction<CmsAiChatContent>) {
      return {
        ...state,
        aiChatContent: action.payload,
      };
    },
    getFooterSuccess(state, action: PayloadAction<FooterData>) {
      return {
        ...state,
        footerData: action.payload,
      };
    },
    getServiceCatalogSuccess(state, action: PayloadAction<ServiceCatalog>) {
      return { ...state, serviceCatalog: action.payload };
    },
    getBusinessEventsSuccess(state, action: PayloadAction<BusinessEvent[]>) {
      return { ...state, businessEvents: action.payload };
    },
    getServiceCategoriesSuccess(state, action: PayloadAction<ServiceCategory[]>) {
      return { ...state, serviceCategories: action.payload };
    },
    getServiceProvidersSuccess(state, action: PayloadAction<CmsResponse<ServiceProvider[]>>) {
      return {
        ...state,
        serviceProviders: action.payload.data,
        serviceProvidersPagination: action.payload.meta.pagination,
      };
    },
    getGroupServicesSuccess(state, action: PayloadAction<CmsResponse<DigitalService[]>>) {
      return {
        ...state,
        groupServices: action.payload.data,
        groupServicesPagination: action.payload.meta.pagination,
      };
    },
    getGroupServicesClean(state) {
      return {
        ...state,
        groupServices: [],
        groupServicesPagination: null,
      };
    },
    getMyDataSuccess(state, action: PayloadAction<MyData>) {
      return { ...state, myData: action.payload };
    },
    getTermsAndConditionsSuccess(state, action: PayloadAction<TermsAndConditions>) {
      return { ...state, termsAndConditions: action.payload };
    },
    getAboutUsSuccess(state, action: PayloadAction<AboutUs>) {
      return { ...state, aboutUs: action.payload };
    },
  },
});

export default CmsContentSlice.reducer;

export const {
  getGuidesSuccess,
  getGuidesPaginatedSuccess,
  getGuideByIdSuccess,
  getPublicPageSuccess,
  getServicesSuccess,
  getArticlesSuccess,
  getServiceByIdSuccess,
  getArticleByIdSuccess,
  searchCmsContentSuccess,
  resetSearchResults,
  searchPageSuccess,
  searchPageLoadMoreSuccess,
  getRelatedArticlesSuccess,
  getGlobalContentSettingsSuccess,
  getArticlesPaginatedSuccess,
  getHeaderSuccess,
  getSignInModalSuccess,
  getAiChatContentSuccess,
  getFooterSuccess,
  getServiceCatalogSuccess,
  getBusinessEventsSuccess,
  getServiceCategoriesSuccess,
  getServiceProvidersSuccess,
  getGroupServicesSuccess,
  getGroupServicesClean,
  getMyDataSuccess,
  getTermsAndConditionsSuccess,
  getAboutUsSuccess,
} = CmsContentSlice.actions;
