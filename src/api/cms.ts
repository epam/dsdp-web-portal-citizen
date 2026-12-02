import { CMS_API_APPENDIX } from 'constants/baseUrl';
import i18n from 'localization';
import { Observable, throwError } from 'rxjs';
import { ajax, AjaxResponse } from 'rxjs/ajax';
import { catchError as rxCatchError } from 'rxjs/operators';
import { AjaxError } from 'rxjs/internal/ajax/errors';
import {
  getPreviewLocale,
  getPreviewToken,
  isDraftPreviewEnabled,
  isPreviewEnabled,
} from 'utils/previewMode';
import { Api } from './setupApi';

const DEFAULT_LOCALE = 'en';

class CmsApi extends Api {
  // The BFF in front of Strapi resolves locale from the Accept-Language header, not
  // the `locale` query param — so both must carry the same value, or the BFF falls
  // back to whatever the browser's Accept-Language happens to be (e.g. the `Language`
  // cookie), ignoring the locale we actually asked for. This is the single place that
  // decides "what locale is this request for" for every CmsApi call.
  private static getEffectiveLocale(): string {
    return getPreviewLocale() || i18n.language;
  }

  protected override getHttpHeaders(): Record<string, string> {
    const base = super.getHttpHeaders();
    const headers = { ...base, 'Accept-Language': CmsApi.getEffectiveLocale() };
    const token = getPreviewToken();
    if (isDraftPreviewEnabled() && token) {
      return { ...headers, Authorization: `Bearer ${token}` };
    }
    return headers;
  }

  get$<T = unknown>(appendixUrl: string): Observable<AjaxResponse<T>> {
    // update or create locale query based on appendix url, even if there are existing queries
    const url = new URL(`${this.baseUrl}/${appendixUrl}`);
    url.searchParams.set('locale', CmsApi.getEffectiveLocale());
    // remove leading slash
    const pathname = url.pathname.substring(1);

    if (isDraftPreviewEnabled()) {
      url.searchParams.set('status', 'draft');
    }
    if (isPreviewEnabled()) {
      url.searchParams.set('cache', Date.now().toString());
    }

    return super.get$<T>(pathname.concat(url.search));
  }

  getWithLocaleFallback$<T = unknown>(appendixUrl: string): Observable<AjaxResponse<T>> {
    const currentLocale = CmsApi.getEffectiveLocale();

    if (currentLocale === DEFAULT_LOCALE) {
      return this.get$<T>(appendixUrl);
    }

    return this.get$<T>(appendixUrl).pipe(
      rxCatchError((error: AjaxError) => {
        if (error.status === 404) {
          const url = new URL(`${this.baseUrl}/${appendixUrl}`);
          url.searchParams.set('locale', DEFAULT_LOCALE);
          if (isDraftPreviewEnabled()) {
            url.searchParams.set('status', 'draft');
          }
          if (isPreviewEnabled()) {
            url.searchParams.set('cache', Date.now().toString());
          }

          return ajax<T>({
            url: url.toString(),
            headers: {
              ...this.getHttpHeaders(),
              'Accept-Language': DEFAULT_LOCALE,
            },
            method: 'GET',
            withCredentials: true,
          });
        }
        return throwError(() => error);
      }),
    );
  }
}

export const api = new CmsApi(window.location.origin, {
  'Content-Type': 'application/json',
});

export interface CmsEntity {
  id: number;
  documentId: string;
  title: string;
  content?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string;
}

export type CmsAction = {
  id: number;
  label: string;
  link: string;
  isExternal: boolean;
};

export type CmsSocialLink = {
  id: number;
  label: string;
  link: string | null;
  icon: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
};

export type FeaturedArticle = {
  id: number;
  documentId: string;
  title: string;
  description: string | null;
  content: string;
  date: string;
  poster: CmsFlatMedia | null;
  categories: CmsCategory[];
};

export type FeaturedGuide = {
  id: number;
  documentId: string;
  title: string;
  description: string;
  timeToRead: number;
  picture: CmsFlatMedia | null;
  categories: CmsCategory[];
  videoUrl?: string | null;
  duration?: string | null;
};

export type GlobalContentSettings = {
  id: number;
  documentId: string;
  featuredArticle: FeaturedArticle | null;
  featuredGuide: FeaturedGuide | null;
  defaultCategoryImage: CmsFlatMedia | null;
  defaultServiceImage: CmsFlatMedia | null;
  defaultProviderImage: CmsFlatMedia | null;
};

export type CmsMediaFormat = {
  url: string;
  width: number;
  height: number;
};

export type CmsUploadedDocument = {
  id: number;
  documentId: string;
  url: string;
  alternativeText: string | null;
  formats?: {
    thumbnail?: CmsMediaFormat;
    small?: CmsMediaFormat;
    medium?: CmsMediaFormat;
    large?: CmsMediaFormat;
  };
};

// Flattened media shape returned by the flatten-media middleware on article routes
export type CmsFlatMedia = {
  url: string;
  alt: string | null;
  focalPoint?: { x: number; y: number } | null;
  formats?: {
    thumbnail?: string;
    small?: string;
    medium?: string;
    large?: string;
  };
};

export type CmsCategory = {
  id: number;
  documentId: string;
  name: string;
};

export type CmsAuthor = {
  id: number;
  documentId: string;
  username: string;
  firstname?: string;
  lastname?: string;
  avatar?: CmsFlatMedia | null;
};

export interface Article extends CmsEntity {
  poster: CmsFlatMedia | null;
  description: string | null;
  date: string;
  action: CmsAction | null;
  news_author: CmsAuthor;
  categories: CmsCategory[];
  tags: string[];
}

export interface Guide extends CmsEntity {
  description: string;
  timeToRead: number;
  duration?: string | null;
  categories: CmsCategory[];
  videoUrl?: string | null;
}

export interface GuideContentSection {
  id?: number;
  title: string;
  description: string;
}

export interface GuideBusinessStructureItem {
  id: number;
  title: string;
  content: string;
}

export interface GuideBusinessStructures {
  id: number;
  title: string;
  items: GuideBusinessStructureItem[];
}

export interface GuideRecommendedItem {
  id: number;
  image: CmsFlatMedia | null;
  title: string;
  description: string;
  link: string | null;
}

export interface GuideVideoTranscriptItem {
  id: number;
  timestamp: string;
  speaker: string | null;
  text: string;
}

export interface GuideFeedback {
  id: number;
  title: string;
  email: string;
}

export interface GuideCta {
  id: number;
  title: string;
  description: string;
  buttonLabel: string;
  service: Pick<CmsEntity, 'id' | 'documentId' | 'title'> | null;
}

export interface GuideDetails extends Guide {
  picture: CmsFlatMedia | null;
  aboutTitle?: string;
  aboutContent?: string;
  accordionSectionTitle?: string;
  accordionItems?: GuideBusinessStructureItem[];
  recommendationSectionTitle?: string;
  recommendations?: GuideRecommendedItem[];
  howToChoose?: GuideContentSection;
  filingObligations?: GuideContentSection;
  feedback?: GuideFeedback | null;
  duration?: string | null;
  videoTranscript?: GuideVideoTranscriptItem[];
  cta?: GuideCta | null;
}

export interface DigitalService extends CmsEntity {
  icon: CmsFlatMedia;
  subtitle?: string | null;
  description: string;
  categories: Pick<ServiceCategory, 'id' | 'documentId' | 'name'>[];
  whoCanUse: {
    targetAudience: Array<{ id: number; value: string }>;
  } | null;
  cost?: string | null;
  processingTime?: string | null;
  provider?: { id: number; documentId: string; name: string } | null;
  roles?: ServiceRole[];
}

export interface ServiceRole {
  id: number;
  role: string;
  documentId: string;
}

export interface ApplyButton {
  id: number;
  label: string;
  externalUrl: string | null;
}

export interface DigitalServiceDetails extends DigitalService {
  intro: string | null;
  serviceKey: string | null;
  applyButton: ApplyButton | null;
  serviceExplanation: {
    id: number;
    title: string;
    description: string;
  };
  applicationProcess: {
    id: number;
    title: string;
    description: string;
    steps: Array<{
      id: number;
      title: string;
      details: string | null;
    }>;
  };
  faq: {
    id: number;
    title: string;
    description: string | null;
    questions: Array<{
      id: number;
      title: string;
      description: string;
    }>;
  };
  benefitsSection: {
    id: number;
    title: string;
    description: string | null;
    items: Array<{ id: number; title: string; description: string }>;
  } | null;
  whoCanUse: {
    id: number;
    title: string;
    targetAudienceTitle: string | null;
    targetAudience: Array<{ id: number; value: string }>;
    eligibilityTitle: string | null;
    eligibilityRequirements: Array<{ id: number; value: string }>;
  } | null;
  requirements: {
    id: number;
    title: string;
    groups: Array<{ id: number; title: string; content: string }>;
  } | null;
  legalBasis: {
    id: number;
    title: string;
    summary: string;
    keyProvisions: string | null;
  } | null;
  feedbackSection: {
    id: number;
    title: string;
    email: string;
  } | null;
  cost: string | null;
  processingTime: string | null;
  helpdesk: {
    id: number;
    title: string | null;
    phone: string | null;
    phoneNote: string | null;
    email: string | null;
    workingHours: string | null;
    website: string | null;
    websiteLabel: string | null;
  } | null;
  provider: {
    id: number;
    documentId: string;
    name: string;
    logo: { url: string; alternativeText: string | null } | null;
  } | null;
  roles?: ServiceRole[];
}

export interface CmsBlock {
  id: number;
  __component: string;
  [key: string]: unknown;
}

export type CmsBlockHeaderAction = {
  id: number;
  label?: string | null;
  // relative portal path
  action?: string | null;
};

export type CmsBlockHeader = {
  id: number;
  title?: string;
  description?: string;
  category?: string;
  action?: CmsBlockHeaderAction | null;
};

export interface HeroBlockData extends CmsBlock {
  __component: 'blocks.hero';
  title: string;
  description?: string;
  backgroundImage?: CmsFlatMedia;
  cta?: CmsAction | null;
}

export type DemoStep = {
  id: number;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  action?: CmsAction | null;
};

export interface DemoStepsBlockData extends CmsBlock {
  __component: 'blocks.demo-steps';
  header: CmsBlockHeader;
  steps: DemoStep[];
}

export interface TitleAndDescriptionBlockData extends CmsBlock {
  __component: 'blocks.title-and-description';
  title: string;
  description: string;
}

export interface BannerBlockData extends CmsBlock {
  __component: 'blocks.banner';
  title: string;
  subtitle: string;
  Link: CmsAction[];
}

export interface ProductIllustrationBlockData extends CmsBlock {
  __component: 'blocks.product-illustration';
  icon?: Pick<CmsFlatMedia, 'url'> | null;
}

export type CapabilityCard = {
  id: number;
  title: string;
  description: string | null;
  icon: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
};

export interface CapabilitiesBlockData extends CmsBlock {
  __component: 'blocks.capabilities';
  title: string;
  subtitle?: string | null;
  closingStatement?: string | null;
  cards: CapabilityCard[];
  cta?: CmsAction | null;
}

export type UseCaseItem = {
  id: number;
  title: string;
  description?: string | null;
  icon?: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
};

export interface UseCasesBlockData extends CmsBlock {
  __component: 'blocks.use-cases';
  title: string;
  items: UseCaseItem[];
  cta?: CmsAction | null;
}

export interface FaqBlockData extends CmsBlock, NonNullable<DigitalServiceDetails['faq']> {
  __component: 'service.faq';
}

export type TechStackItem = {
  id: number;
  name: string;
  logo: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
};

export type TechStackCategory = {
  id: number;
  name: string;
  items: TechStackItem[];
};

export interface TechStackBlockData extends CmsBlock {
  __component: 'blocks.tech-stack';
  title: string;
  categories: TechStackCategory[];
}

export type HomeBlock =
  | HeroBlockData
  | DemoStepsBlockData
  | TitleAndDescriptionBlockData
  | BannerBlockData
  | ProductIllustrationBlockData
  | CapabilitiesBlockData
  | UseCasesBlockData
  | FaqBlockData
  | TechStackBlockData;

export type HomeBlockType = HomeBlock['__component'];

export interface PublicPage {
  id: number;
  documentId: string;
  blocks: Array<HomeBlock>;
}

export interface CmsResponse<T = unknown> {
  data: T;
  meta: {
    pagination: {
      page: number,
      pageSize: number,
      pageCount: number,
      total: number,
    }
  }
}

export interface CmsSearchResultItem {
  documentId: string;
  title: string;
  highlights?: {
    content?: string[];
  };
}

export interface CmsSearchResponse {
  result: Record<'guides' | 'news' | 'services', CmsSearchResultItem[]>;
  searchAfter: Array<string | number> | null;
}

export const getArticles = (params?: { page: number; pageSize: number; excludeDocumentId?: string }) => {
  if (params) {
    const searchParams = new URLSearchParams({
      'pagination[page]': String(params.page),
      'pagination[pageSize]': String(params.pageSize),
      'sort[0]': 'date:desc',
    });
    if (params.excludeDocumentId) {
      searchParams.set('filters[documentId][$ne]', params.excludeDocumentId);
    }
    return api.get$<CmsResponse<Article[]>>(`${CMS_API_APPENDIX}/articles?${searchParams.toString()}`);
  }
  return api.get$<CmsResponse<Article[]>>(`${CMS_API_APPENDIX}/articles`);
};

export const getGuides = () => {
  return api.get$<CmsResponse<Guide[]>>(`${CMS_API_APPENDIX}/guides`);
};

export const getGuideById = (guideId: string) => {
  const url = `${CMS_API_APPENDIX}/guides/${guideId}`;
  return api.getWithLocaleFallback$<CmsResponse<GuideDetails>>(url);
};

export const getGuidesPaginated = (params?: {
  page: number; pageSize: number;
  filter?: string; excludeDocumentId?: string }) => {
  if (params) {
    const searchParams = new URLSearchParams({
      'pagination[page]': String(params.page),
      'pagination[pageSize]': String(params.pageSize),
      'sort[0]': 'updatedAt:desc',
      'sort[1]': 'createdAt:desc',
    });
    if (params.filter === 'video') {
      searchParams.set('filters[videoUrl][$notNull]', 'true');
    } else if (params.filter === 'articles') {
      searchParams.set('filters[videoUrl][$null]', 'true');
    }
    if (params.excludeDocumentId) {
      searchParams.set('filters[documentId][$ne]', params.excludeDocumentId);
    }
    return api.get$<CmsResponse<Guide[]>>(`${CMS_API_APPENDIX}/guides?${searchParams.toString()}`);
  }
  return api.get$<CmsResponse<Guide[]>>(`${CMS_API_APPENDIX}/guides`);
};

export const getPublicPage = () => {
  return api.get$<CmsResponse<PublicPage>>(`${CMS_API_APPENDIX}/home`);
};

export interface GetServicesParams {
  page?: number;
  pageSize?: number;
  filterBy?: {
    field: string;
    documentId: string;
  };
  roleFilter?: string[];
  excludeRole?: string[];
}

export const getServices = (params?: GetServicesParams) => {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('pagination[page]', String(params.page));
  if (params?.pageSize) searchParams.set('pagination[pageSize]', String(params.pageSize));
  if (params?.filterBy) {
    searchParams.set(`filters[${params.filterBy.field}][documentId][$eq]`, params.filterBy.documentId);
  }
  params?.roleFilter?.forEach((role, index) => {
    searchParams.append(`filters[roles][role][$in][${index}]`, role);
  });
  params?.excludeRole?.forEach((role, index) => {
    searchParams.append(`filters[$not][roles][role][$in][${index}]`, role);
  });
  const qs = searchParams.toString();
  return api.get$<CmsResponse<DigitalService[]>>(`${CMS_API_APPENDIX}/services${qs ? `?${qs}` : ''}`);
};

export const getServiceById = (serviceId: string) => {
  return api.getWithLocaleFallback$<CmsResponse<DigitalServiceDetails>>(`${CMS_API_APPENDIX}/services/${serviceId}`);
};

export const getArticleById = (articleId: string) => {
  return api.getWithLocaleFallback$<CmsResponse<Article>>(`${CMS_API_APPENDIX}/articles/${articleId}`);
};

export const searchCmsContent = (query: string) => {
  const urlQuery = new URLSearchParams({ query }).toString();
  return api.get$<CmsSearchResponse>(`${CMS_API_APPENDIX}/search?${urlQuery}`);
};

export type CatalogTabType = 'business-event' | 'category' | 'provider';

export interface CatalogTab {
  id: number;
  label: string;
  type: CatalogTabType;
}

export interface ServiceCatalog {
  id: number;
  documentId: string;
  title: string;
  seeEventServicesCaption: string | null;
  availableServicesCaption: string | null;
  tabs: CatalogTab[];
}

export interface BusinessEventService {
  id: number;
  documentId: string;
  title: string;
  description: string;
  icon?: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
}

export interface BusinessEvent {
  id: number;
  documentId: string;
  name: string;
  description: string | null;
  logo: CmsFlatMedia | null;
  bulletPoints: Array<{ id: number; value: string }>;
  services: BusinessEventService[];
}

export const getServiceCatalog = () => {
  return api.get$<CmsResponse<ServiceCatalog>>(`${CMS_API_APPENDIX}/service-catalog`);
};

export interface MyDataSidebar {
  ctaButton: string | null;
  ctaButtonDescription: string | null;
}

export interface MyDataDataProviders {
  id: number;
  title: string | null;
  items: Array<{ id: number; value: string }>;
}

export interface MyData {
  id: number;
  documentId: string;
  title: string;
  description: string | null;
  availableInformationSection: DigitalServiceDetails['benefitsSection'];
  dataProviders: MyDataDataProviders | null;
  feedbackSection: DigitalServiceDetails['feedbackSection'];
  sidebar: MyDataSidebar | null;
}

export const getMyData = () => {
  return api.get$<CmsResponse<MyData>>(`${CMS_API_APPENDIX}/my-data`);
};

export const getBusinessEvents = () => {
  return api.get$<CmsResponse<BusinessEvent[]>>(`${CMS_API_APPENDIX}/business-events`);
};

export interface ServiceCategory {
  id: number;
  documentId: string;
  name: string;
  image: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
  services: Array<{ id: number }> | null;
}

export const getServiceCategories = () => {
  const searchParams = new URLSearchParams({
    'pagination[pageSize]': '100',
  });
  return api.get$<CmsResponse<ServiceCategory[]>>(`${CMS_API_APPENDIX}/categories?${searchParams.toString()}`);
};

export interface ServiceProvider {
  id: number;
  documentId: string;
  name: string;
  description: string | null;
  logo: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
  services: Array<{ id: number }> | null;
}

export const getServiceProviders = (params: { page: number; pageSize: number }) => {
  const searchParams = new URLSearchParams({
    'pagination[page]': String(params.page),
    'pagination[pageSize]': String(params.pageSize),
  });
  return api.get$<CmsResponse<ServiceProvider[]>>(`${CMS_API_APPENDIX}/providers?${searchParams.toString()}`);
};

export const getRelatedArticles = (excludeDocumentId: string) => {
  const params = new URLSearchParams({
    'pagination[limit]': '6',
    'sort[0]': 'date:desc',
    'filters[documentId][$ne]': excludeDocumentId,
  });
  return api.get$<CmsResponse<Article[]>>(`${CMS_API_APPENDIX}/articles?${params.toString()}`);
};

export const getGlobalContentSettings = () => {
  const url = `${CMS_API_APPENDIX}/global-content-setting`;
  return api.get$<CmsResponse<GlobalContentSettings>>(url);
};

export interface FooterNavigationGroup {
  id: number;
  title: string;
  items: CmsAction[];
}

export interface FooterData {
  id: number;
  documentId: string;
  navigationGroups: FooterNavigationGroup[];
  copyrightText: string | null;
  socialLinks?: CmsSocialLink[] | null;
}

export const getFooter = () => api.get$<CmsResponse<FooterData>>(`${CMS_API_APPENDIX}/footer`);

export interface CmsNavItem {
  id: number;
  label: string;
  link: string;
  isExternal: boolean;
}

export interface CmsHeader {
  id: number;
  documentId: string;
  logo: CmsFlatMedia | null;
  navigation: CmsNavItem[];
  signInLabel?: string | null;
  // "Official website" banner fields: still sent by CMS models that use the banner (see GovernmentBanner),
  // absent from the DRDP header model
  actions?: CmsAction[];
  coatOfArms?: CmsFlatMedia | null;
  officialText?: string | null;
  identifyLinkLabel?: string | null;
  identifyLinkUrl?: string | null;
  identifyLeftColumnContent?: string | null;
  identifyRightColumnContent?: string | null;
  identifyLeftColumnIcon?: CmsFlatMedia | null;
  identifyRightColumnIcon?: CmsFlatMedia | null;
}

export const getHeader = () => {
  return api.get$<CmsResponse<CmsHeader>>(`${CMS_API_APPENDIX}/header`);
};

export interface CmsCtaButton {
  id: number;
  label: string;
  url: string;
}

export interface CmsSignInModal {
  id: number;
  documentId: string;
  title: string;
  intro: string;
  newUserHeading: string;
  newUserDescription: string;
  newUserCta: CmsCtaButton;
  existingUserHeading: string;
  existingUserDescription: string;
  existingUserButtonLabel: string;
}

export const getSignInModal = () => {
  return api.get$<CmsResponse<CmsSignInModal>>(`${CMS_API_APPENDIX}/sign-in-modal`);
};

// Editable AI chat texts. `guestMessage` is Markdown, so editors can add links to it
export interface CmsAiChatContent {
  id: number;
  documentId: string;
  title: string;
  launcherLabel: string;
  guestMessage: string;
  emptyTitle: string;
  emptyDescription: string;
  placeholder: string;
  guestPlaceholder: string;
}

export const getAiChatContent = () => {
  return api.get$<CmsResponse<CmsAiChatContent>>(`${CMS_API_APPENDIX}/ai-chat`);
};

export interface TermsAndConditions extends CmsEntity {
  content: string;
}

export const getTermsAndConditions = () => {
  return api.get$<CmsResponse<TermsAndConditions>>(`${CMS_API_APPENDIX}/terms`);
};

export interface ContactPageContent extends CmsEntity {
  pageHeading: string;
  consentText: string;
}

export const getContactPageContent = () => {
  return api.get$<CmsResponse<ContactPageContent>>(`${CMS_API_APPENDIX}/contact-page`);
};

export interface AboutUsScore {
  id: number;
  scoreName: string;
  value: string;
}

export interface AboutUsValueCard {
  id: number;
  title: string;
  description: string;
}

export interface AboutUsValuesSection {
  id: number;
  title: string | null;
  hint: string | null;
  valueCards: AboutUsValueCard[];
}

export interface AboutUsLeader {
  id: number;
  name: string | null;
  role: string | null;
  photo: Pick<CmsUploadedDocument, 'url' | 'alternativeText'> | null;
}

export interface AboutUsLeadershipSection {
  id: number;
  title: string | null;
  previousLabel: string | null;
  nextLabel: string | null;
  leaders: AboutUsLeader[];
}

export interface AboutUsPhase {
  id: number;
  title: string | null;
  text: string | null;
}

export interface AboutUsPhasesSection {
  id: number;
  title: string | null;
  description: string | null;
  hint: string | null;
  phases: AboutUsPhase[];
}

export interface AboutUsInformationSection {
  id: number;
  image: Pick<CmsUploadedDocument, 'url' | 'alternativeText'> | null;
  title: string | null;
  description: string | null;
}

export interface AboutUsCtaSection {
  id: number;
  title: string | null;
  button: CmsAction | null;
}

export interface AboutUs {
  id: number;
  documentId: string;
  title: string;
  description: string;
  scoreTitle: string | null;
  scoreDescription: string | null;
  scores: AboutUsScore[];
  valuesSection: AboutUsValuesSection | null;
  leadershipSection: AboutUsLeadershipSection | null;
  phasesSection: AboutUsPhasesSection | null;
  informationSection: AboutUsInformationSection | null;
  ctaSection: AboutUsCtaSection | null;
}

export const getAboutUs = () => {
  return api.get$<CmsResponse<AboutUs>>(`${CMS_API_APPENDIX}/about`);
};
