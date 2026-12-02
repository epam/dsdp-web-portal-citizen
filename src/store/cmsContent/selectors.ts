import { createSelector } from '@reduxjs/toolkit';
import {
  createAsyncActionErrorSelector,
  createAsyncActionIsLoadedSelector,
  createAsyncActionIsLoadingSelector,
} from 'store/asyncAction';
import { RootState } from 'store/rootReducer';
import type { FeaturedArticle, FeaturedGuide, HomeBlock } from 'api/cms';
import {
  getArticleByIdRequest,
  getArticlesRequest,
  getArticlesPaginatedRequest,
  getFooterRequest,
  getGuideByIdRequest,
  getGuidesRequest,
  getGuidesPaginatedRequest,
  getRelatedArticlesRequest,
  getPublicPageRequest,
  getServiceByIdRequest,
  getServicesRequest,
  searchCmsContentRequest,
  searchPageRequest,
  searchPageLoadMoreRequest,
  getHeaderRequest,
  getServiceCatalogRequest,
  getBusinessEventsRequest,
  getServiceCategoriesRequest,
  getServiceProvidersRequest,
  getGroupServicesRequest,
  getMyDataRequest,
  getTermsAndConditionsRequest,
  getAboutUsRequest,
} from './slice';

export const selectCmsContentState = (state: RootState) => state.cmsContent;

export const selectGuides = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.guides.items,
);

export const selectDigitalServices = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.services.items,
);

export const selectArticles = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.articles.items,
);

export const selectGuidesIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getGuidesRequest.type),
  (isLoading) => isLoading,
);

export const selectCurrentGuide = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.currentGuide,
);

export const selectCurrentGuideLoading = createSelector(
  createAsyncActionIsLoadingSelector(getGuideByIdRequest.type),
  (isLoading) => isLoading,
);

export const selectCurrentGuideLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getGuideByIdRequest.type),
  (isLoaded) => isLoaded,
);

export const selectGuidesPagination = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.guidesPagination,
);

export const selectGuidesPaginatedIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getGuidesPaginatedRequest.type),
  (isLoading) => isLoading,
);

export const selectGuidesPaginatedIsLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getGuidesPaginatedRequest.type),
  (isLoaded) => isLoaded,
);

export const selectPublicPage = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.publicPage,
);

export const selectPublicPageBlocks = createSelector(
  selectPublicPage,
  (page): HomeBlock[] => page?.blocks ?? [],
);

export const selectPublicPageIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getPublicPageRequest.type),
  (isLoading) => isLoading,
);

export const selectHero = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.hero,
);

export const selectHeroTitle = createSelector(
  selectHero,
  (hero) => hero.title,
);

export const selectHeroDescription = createSelector(
  selectHero,
  (hero) => hero.description,
);

export const selectHeroBackgroundImage = createSelector(
  selectHero,
  (hero) => hero.backgroundImage,
);

export const selectServicesIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getServicesRequest.type),
  (isLoading) => isLoading,
);

export const selectArticlesIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getArticlesRequest.type),
  (isLoading) => isLoading,
);

export const selectCurrentService = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.currentService,
);

export const selectCurrentServiceLoading = createSelector(
  createAsyncActionIsLoadingSelector(getServiceByIdRequest.type),
  (isLoading) => isLoading,
);
export const selectCurrentServiceLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getServiceByIdRequest.type),
  (isLoaded) => isLoaded,
);
export const selectSearchResults = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.searchResults,
);
export const selectSearchResultsLoading = createSelector(
  createAsyncActionIsLoadingSelector(searchCmsContentRequest.type),
  (isLoading) => isLoading,
);
export const selectSearchResultsError = createAsyncActionErrorSelector(searchCmsContentRequest.type);

export const selectSearchPage = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.searchPage,
);
export const selectSearchPageItems = createSelector(
  selectSearchPage,
  (searchPage) => searchPage?.items ?? [],
);
export const selectSearchPageSearchAfter = createSelector(
  selectSearchPage,
  (searchPage) => searchPage?.searchAfter ?? null,
);
export const selectSearchPageHasMore = createSelector(
  selectSearchPageSearchAfter,
  (searchAfter) => searchAfter !== null,
);
export const selectSearchPageLoading = createSelector(
  createAsyncActionIsLoadingSelector(searchPageRequest.type),
  (isLoading) => isLoading,
);
export const selectSearchPageLoaded = createSelector(
  createAsyncActionIsLoadedSelector(searchPageRequest.type),
  (isLoaded) => isLoaded,
);
export const selectSearchPageLoadMoreLoading = createSelector(
  createAsyncActionIsLoadingSelector(searchPageLoadMoreRequest.type),
  (isLoading) => isLoading,
);
export const selectSearchPageError = createAsyncActionErrorSelector(searchPageRequest.type);
export const selectCurrentArticle = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.currentArticle,
);
export const selectCurrentArticleLoading = createSelector(
  createAsyncActionIsLoadingSelector(getArticleByIdRequest.type),
  (isLoading) => isLoading,
);
export const selectCurrentArticleLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getArticleByIdRequest.type),
  (isLoaded) => isLoaded,
);

export const selectRelatedArticles = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.relatedArticles,
);

export const selectRelatedArticlesIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getRelatedArticlesRequest.type),
  (isLoading) => isLoading,
);

export const selectGlobalContentSettings = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.globalContentSettings,
);

export const selectFeaturedArticle = createSelector(
  selectGlobalContentSettings,
  (settings): FeaturedArticle | null => settings?.featuredArticle ?? null,
);

export const selectFeaturedGuide = createSelector(
  selectGlobalContentSettings,
  (settings): FeaturedGuide | null => settings?.featuredGuide ?? null,
);

export const selectArticlesPagination = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.articlesPagination,
);

export const selectArticlesPaginatedIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getArticlesPaginatedRequest.type),
  (isLoading) => isLoading,
);

export const selectArticlesPaginatedIsLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getArticlesPaginatedRequest.type),
  (isLoaded) => isLoaded,
);

export const selectFooterData = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.footerData,
);

export const selectFooterIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getFooterRequest.type),
  (isLoading) => isLoading,
);

export const selectServiceCatalog = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.serviceCatalog,
);

export const selectServiceCatalogIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getServiceCatalogRequest.type),
  (isLoading) => isLoading,
);

export const selectBusinessEvents = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.businessEvents,
);

export const selectBusinessEventsIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getBusinessEventsRequest.type),
  (isLoading) => isLoading,
);

export const selectBusinessEventsIsLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getBusinessEventsRequest.type),
  (isLoaded) => isLoaded,
);

export const selectServiceCategories = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.serviceCategories,
);

export const selectServiceCategoriesIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getServiceCategoriesRequest.type),
  (isLoading) => isLoading,
);

export const selectServiceCategoriesIsLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getServiceCategoriesRequest.type),
  (isLoaded) => isLoaded,
);

export const selectServiceProviders = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.serviceProviders,
);

export const selectServiceProvidersPagination = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.serviceProvidersPagination,
);

export const selectServiceProvidersIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getServiceProvidersRequest.type),
  (isLoading) => isLoading,
);

export const selectServiceProvidersIsLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getServiceProvidersRequest.type),
  (isLoaded) => isLoaded,
);

export const selectGroupServices = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.groupServices,
);

export const selectGroupServicesPagination = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.groupServicesPagination,
);

export const selectGroupServicesIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getGroupServicesRequest.type),
  (isLoading) => isLoading,
);

export const selectGroupServicesIsLoaded = createSelector(
  createAsyncActionIsLoadedSelector(getGroupServicesRequest.type),
  (isLoaded) => isLoaded,
);

export const selectBusinessEventByDocumentId = (documentId: string) => createSelector(
  selectBusinessEvents,
  (events) => events.find((e) => e.documentId === documentId) ?? null,
);

export const selectServiceCategoryByDocumentId = (documentId: string) => createSelector(
  selectServiceCategories,
  (categories) => categories.find((c) => c.documentId === documentId) ?? null,
);

export const selectServiceProviderByDocumentId = (documentId: string) => createSelector(
  selectServiceProviders,
  (providers) => providers.find((p) => p.documentId === documentId) ?? null,
);

export const selectHeader = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.header,
);

export const selectHeaderNavigation = createSelector(
  selectHeader,
  (header) => header?.navigation ?? [],
);

export const selectHeaderLogo = createSelector(
  selectHeader,
  (header) => header?.logo ?? '',
);

export const selectHeaderSignInLabel = createSelector(
  selectHeader,
  (header) => header?.signInLabel ?? null,
);

export const selectSignInModal = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.signInModal,
);

export const selectAiChatContent = createSelector(
  selectCmsContentState,
  (cmsContent) => cmsContent.aiChatContent,
);

export const selectHeaderIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getHeaderRequest.type),
  (isLoading) => isLoading,
);

export const selectMyData = (state: RootState) => state.cmsContent.myData;

export const selectMyDataLoading = createSelector(
  createAsyncActionIsLoadingSelector(getMyDataRequest.type),
  (isLoading) => isLoading,
);

export const selectTermsAndConditions = (state: RootState) => state.cmsContent.termsAndConditions;

export const selectTermsAndConditionsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getTermsAndConditionsRequest.type),
  (isLoading) => isLoading,
);

export const selectAboutUs = (state: RootState) => state.cmsContent.aboutUs;

export const selectAboutUsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getAboutUsRequest.type),
  (isLoading) => isLoading,
);
