import i18n from 'localization';
import { CMS_API_APPENDIX } from 'constants/baseUrl';
import { Api } from './setupApi';

const SEARCH_API_APPENDIX = `${CMS_API_APPENDIX}/search`;

export const SEARCH_PAGE_SIZE = 20;

class SearchApi extends Api {
  searchPageContent$<T = unknown>(
    query: string,
    extraParams: Record<string, string> = {},
    searchAfter?: Array<string | number>,
  ) {
    const params = new URLSearchParams({ query, locale: i18n.language, ...extraParams });
    if (searchAfter) {
      searchAfter.forEach((val) => params.append('searchAfter', String(val)));
    }
    return super.get$<T>(`${SEARCH_API_APPENDIX}?${params.toString()}`);
  }
}

export const searchApi = new SearchApi(window.location.origin, {
  'Content-Type': 'application/json',
});

export type SearchResultType = 'service' | 'guide' | 'news';

export type SearchPublishedFilter = 'all' | 'week' | 'month' | 'year';

const DATE_FILTER_MAP: Record<Exclude<SearchPublishedFilter, 'all'>, string> = {
  week: 'now-7d',
  month: 'now-1M',
  year: 'now-1y',
};

export interface SearchResultCategory {
  documentId: string;
  label: string;
}

export interface SearchResultItem {
  documentId: string;
  title: string;
  description: string;
  type: SearchResultType;
  category: SearchResultCategory | null;
  publishedAt: string | null;
  url?: string | null;
}

export interface SearchPageResponse {
  items: SearchResultItem[];
  searchAfter: Array<string | number> | null;
}

export interface SearchServiceResultItem {
  documentId: string;
  type: SearchResultType;
  title: string;
  tags?: string[];
  highlights?: {
    content?: string[];
    summary?: string[];
    title?: string[];
    tags?: string[];
  };
}

export interface SearchServiceResponse {
  result: {
    items: SearchServiceResultItem[];
    searchAfter: Array<string | number> | null;
  };
}

export interface SearchPageRequestPayload {
  query: string;
  type?: SearchResultType | 'all';
  category?: string;
  published?: SearchPublishedFilter;
  searchAfter?: Array<string | number>;
}

export const searchPageContent = (payload: SearchPageRequestPayload) => {
  const {
    query, type, category, published, searchAfter,
  } = payload;

  const extraParams: Record<string, string> = {};
  if (type && type !== 'all') extraParams.contentType = type;
  if (category) extraParams.category = category;
  if (published && published !== 'all') extraParams.date = DATE_FILTER_MAP[published];

  return searchApi.searchPageContent$<SearchPageResponse>(query, extraParams, searchAfter);
};
