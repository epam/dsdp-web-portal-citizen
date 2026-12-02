import { describe, it, expect } from 'vitest';
import reducer, {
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
  getRelatedArticlesSuccess,
  getGlobalContentSettingsSuccess,
  getArticlesPaginatedSuccess,
  getHeaderSuccess,
  getHeaderError,
  getAiChatContentSuccess,
  getFooterSuccess,
  getFooterError,
  getGlobalContentSettingsError,
  getServiceCatalogSuccess,
  getBusinessEventsSuccess,
  getServiceCategoriesSuccess,
  getServiceProvidersSuccess,
  getGroupServicesSuccess,
  getGroupServicesClean,
  getTermsAndConditionsSuccess,
  CmsContentState,
} from '../slice';

describe('cmsContent slice', () => {
  const initialState: CmsContentState = {
    guides: { items: [] },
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
    serviceCatalog: null,
    businessEvents: [],
    serviceCategories: [],
    serviceProviders: [],
    serviceProvidersPagination: null,
    header: null,
    footerData: null,
    groupServices: [],
    groupServicesPagination: null,
    guidesPagination: null,
    currentGuide: null,
    myData: null,
    termsAndConditions: null,
  };

  it('handles getGuidesSuccess', () => {
    const guides = [{ id: 1, title: 'Guide 1' }] as any;
    const state = reducer(initialState, getGuidesSuccess(guides));
    expect(state.guides.items).toEqual(guides);
  });

  it('handles getServicesSuccess', () => {
    const services = [{ id: 1, title: 'Service 1' }] as any;
    const state = reducer(initialState, getServicesSuccess(services));
    expect(state.services.items).toEqual(services);
  });

  it('handles getArticlesSuccess', () => {
    const articles = [{ id: 1, title: 'Article 1' }] as any;
    const state = reducer(initialState, getArticlesSuccess(articles));
    expect(state.articles.items).toEqual(articles);
  });

  it('handles getServiceByIdSuccess', () => {
    const serviceDetails = { id: 1, title: 'Details' } as any;
    const state = reducer(initialState, getServiceByIdSuccess(serviceDetails));
    expect(state.currentService).toEqual(serviceDetails);
  });

  it('handles searchCmsContentSuccess', () => {
    const searchResponse = { result: { services: [{ title: 'S1' }] } } as any;
    const state = reducer(initialState, searchCmsContentSuccess(searchResponse));
    expect(state.searchResults).toEqual(searchResponse.result);
  });

  it('handles resetSearchResults', () => {
    const stateWithResults = { ...initialState, searchResults: { services: [] } } as any;
    const state = reducer(stateWithResults, resetSearchResults());
    expect(state.searchResults).toBeNull();
  });

  it('handles getPublicPageSuccess - stores publicPage as-is', () => {
    const mockPublicPage = {
      id: 1,
      documentId: 'home-doc',
      blocks: [
        {
          __component: 'blocks.hero',
          id: 1,
          title: 'Hero Title',
          description: 'Hero Desc',
          backgroundImage: { url: '/hero.png', alt: null },
        },
        {
          __component: 'blocks.title-and-description',
          id: 2,
          title: 'Title',
          description: 'Desc',
        },
        {
          __component: 'blocks.demo-steps',
          id: 3,
          steps: [{ id: 2, title: 'Step 1' }],
          header: {
            id: 11, title: 'Demo Steps Title', description: 'D Desc', category: 'D Cat',
          },
        },
        {
          __component: 'blocks.tech-stack',
          id: 4,
          title: 'Tech Stack Title',
          categories: [],
        },
      ],
    } as any;

    const state = reducer(initialState, getPublicPageSuccess(mockPublicPage));

    expect(state.publicPage).toEqual(mockPublicPage);
    // guides/services/articles state is not touched by getPublicPageSuccess
    expect(state.guides.items).toHaveLength(0);
    expect(state.services.items).toHaveLength(0);
    expect(state.articles.items).toHaveLength(0);
  });

  it('handles getPublicPageSuccess with empty blocks', () => {
    const mockPublicPage = { id: 1, documentId: 'home-doc', blocks: [] } as any;
    const state = reducer(initialState, getPublicPageSuccess(mockPublicPage));
    expect(state.publicPage).toEqual(mockPublicPage);
    expect(state.publicPage?.blocks).toHaveLength(0);
  });

  it('handles getGuidesPaginatedSuccess', () => {
    const payload = {
      data: [{ id: 1, title: 'Guide 1' }],
      meta: {
        pagination: {
          page: 1, pageSize: 6, pageCount: 2, total: 10,
        },
      },
    } as any;
    const state = reducer(initialState, getGuidesPaginatedSuccess(payload));
    expect(state.guides.items).toEqual(payload.data);
    expect(state.guidesPagination).toEqual(payload.meta.pagination);
  });

  it('handles getGuideByIdSuccess', () => {
    const guide = { id: 1, documentId: 'g1', title: 'Guide Details' } as any;
    const state = reducer(initialState, getGuideByIdSuccess(guide));
    expect(state.currentGuide).toEqual(guide);
  });

  it('handles getArticleByIdSuccess', () => {
    const article = { id: 1, documentId: 'a1', title: 'Article Details' } as any;
    const state = reducer(initialState, getArticleByIdSuccess(article));
    expect(state.currentArticle).toEqual(article);
  });

  it('handles getRelatedArticlesSuccess', () => {
    const articles = [{ id: 1, title: 'Related 1' }, { id: 2, title: 'Related 2' }] as any;
    const state = reducer(initialState, getRelatedArticlesSuccess(articles));
    expect(state.relatedArticles).toEqual(articles);
  });

  it('handles getGlobalContentSettingsSuccess', () => {
    const settings = {
      id: 1, documentId: 'gcs', featuredArticle: null, featuredGuide: null,
    } as any;
    const state = reducer(initialState, getGlobalContentSettingsSuccess(settings));
    expect(state.globalContentSettings).toEqual(settings);
  });

  it('handles getArticlesPaginatedSuccess', () => {
    const payload = {
      data: [{ id: 1, title: 'Article 1' }],
      meta: {
        pagination: {
          page: 1, pageSize: 10, pageCount: 3, total: 25,
        },
      },
    } as any;
    const state = reducer(initialState, getArticlesPaginatedSuccess(payload));
    expect(state.articles.items).toEqual(payload.data);
    expect(state.articlesPagination).toEqual(payload.meta.pagination);
  });

  it('handles getHeaderSuccess', () => {
    const header = {
      id: 1, documentId: 'header-1', logo: null, navigation: [],
    } as any;
    const state = reducer(initialState, getHeaderSuccess(header));
    expect(state.header).toEqual(header);
  });

  it('handles getAiChatContentSuccess', () => {
    const content = { id: 1, documentId: 'ai-chat-1', title: 'Helper' } as any;
    const state = reducer(initialState, getAiChatContentSuccess(content));
    expect(state.aiChatContent).toEqual(content);
  });

  it('handles getFooterSuccess', () => {
    const footer = {
      id: 1, documentId: 'footer-1', logo: null, navigationGroups: [],
    } as any;
    const state = reducer(initialState, getFooterSuccess(footer));
    expect(state.footerData).toEqual(footer);
  });

  it('preserves cached CMS shell content after an error', () => {
    const stateWithCmsShellContent = {
      ...initialState,
      header: { id: 1, documentId: 'header-1' },
      footerData: { id: 2, documentId: 'footer-1' },
      globalContentSettings: { id: 3, documentId: 'global-1' },
    } as any;

    const headerErrorState = reducer(stateWithCmsShellContent, getHeaderError({ type: 'NOTIFICATION' } as any));
    const footerErrorState = reducer(headerErrorState, getFooterError({ type: 'NOTIFICATION' } as any));
    const settingsErrorState = reducer(
      footerErrorState,
      getGlobalContentSettingsError({ type: 'NOTIFICATION' } as any),
    );

    expect(settingsErrorState.header).toEqual(stateWithCmsShellContent.header);
    expect(settingsErrorState.footerData).toEqual(stateWithCmsShellContent.footerData);
    expect(settingsErrorState.globalContentSettings).toEqual(stateWithCmsShellContent.globalContentSettings);
  });

  it('handles getServiceCatalogSuccess', () => {
    const catalog = {
      id: 1, documentId: 'cat-1', title: 'Catalog', tabs: [],
    } as any;
    const state = reducer(initialState, getServiceCatalogSuccess(catalog));
    expect(state.serviceCatalog).toEqual(catalog);
  });

  it('handles getBusinessEventsSuccess', () => {
    const events = [{ id: 1, documentId: 'be-1', name: 'Event 1' }] as any;
    const state = reducer(initialState, getBusinessEventsSuccess(events));
    expect(state.businessEvents).toEqual(events);
  });

  it('handles getServiceCategoriesSuccess', () => {
    const categories = [{ id: 1, documentId: 'sc-1', name: 'Category 1' }] as any;
    const state = reducer(initialState, getServiceCategoriesSuccess(categories));
    expect(state.serviceCategories).toEqual(categories);
  });

  it('handles getServiceProvidersSuccess', () => {
    const payload = {
      data: [{ id: 1, documentId: 'sp-1', name: 'Provider 1' }],
      meta: {
        pagination: {
          page: 1, pageSize: 10, pageCount: 1, total: 1,
        },
      },
    } as any;
    const state = reducer(initialState, getServiceProvidersSuccess(payload));
    expect(state.serviceProviders).toEqual(payload.data);
    expect(state.serviceProvidersPagination).toEqual(payload.meta.pagination);
  });

  it('handles getGroupServicesSuccess', () => {
    const payload = {
      data: [{ id: 1, documentId: 'gs-1', title: 'Group Service 1' }],
      meta: {
        pagination: {
          page: 1, pageSize: 10, pageCount: 1, total: 1,
        },
      },
    } as any;
    const state = reducer(initialState, getGroupServicesSuccess(payload));
    expect(state.groupServices).toEqual(payload.data);
    expect(state.groupServicesPagination).toEqual(payload.meta.pagination);
  });

  it('handles getTermsAndConditionsSuccess', () => {
    const termsAndConditions = {
      id: 1,
      documentId: 'terms-1',
      title: 'Terms and Conditions',
      content: '## Terms Content',
      locale: 'en',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-06-15T12:00:00.000Z',
      publishedAt: '2024-01-01T00:00:00.000Z',
    } as any;
    const state = reducer(initialState, getTermsAndConditionsSuccess(termsAndConditions));
    expect(state.termsAndConditions).toEqual(termsAndConditions);
  });

  it('handles getGroupServicesClean', () => {
    const stateWithData = {
      ...initialState,
      groupServices: [{ id: 1, title: 'G1' }] as any,
      groupServicesPagination: {
        page: 1, pageSize: 10, pageCount: 2, total: 15,
      },
    };
    const state = reducer(stateWithData, getGroupServicesClean());
    expect(state.groupServices).toEqual([]);
    expect(state.groupServicesPagination).toBeNull();
  });
});
