import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { of, throwError } from 'rxjs';
import { ajax } from 'rxjs/ajax';
import i18n from 'localization';
import type { AjaxError } from 'rxjs/internal/ajax/errors';
import {
  getPreviewLocale,
  getPreviewToken,
  isDraftPreviewEnabled,
  isPreviewEnabled,
} from 'utils/previewMode';
import * as cmsApi from '../cms';

vi.mock('rxjs/ajax', () => ({
  ajax: vi.fn(),
}));

vi.mock('localization', () => ({
  default: { language: 'en', changeLanguage: vi.fn() },
}));

vi.mock('utils/previewMode', () => ({
  isDraftPreviewEnabled: vi.fn(() => false),
  getPreviewLocale: vi.fn(() => null),
  getPreviewToken: vi.fn(() => null),
  isPreviewEnabled: vi.fn(() => false),
}));

describe('cms api', () => {
  const createAjaxError = (status: number, message: string): AjaxError => ({
    name: 'AjaxError',
    message,
    status,
    xhr: { status } as XMLHttpRequest,
    request: {} as any,
    response: undefined,
  } as AjaxError);

  beforeEach(() => {
    vi.clearAllMocks();
    i18n.language = 'en';
    vi.mocked(isDraftPreviewEnabled).mockReturnValue(false);
    vi.mocked(getPreviewLocale).mockReturnValue(null);
    vi.mocked(getPreviewToken).mockReturnValue(null);
    vi.mocked(isPreviewEnabled).mockReturnValue(false);
    (ajax as any).mockReturnValue(of({ response: {} }));
  });

  it('adds status=draft in preview mode', () => {
    vi.mocked(isDraftPreviewEnabled).mockReturnValue(true);

    cmsApi.getArticles().subscribe();

    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('status=draft'),
      method: 'GET',
    }));
  });

  it('adds Authorization header with Bearer token in draft preview mode', () => {
    vi.mocked(isDraftPreviewEnabled).mockReturnValue(true);
    vi.mocked(getPreviewToken).mockReturnValue('test-token-xyz');

    cmsApi.getArticles().subscribe();

    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      headers: expect.objectContaining({
        Authorization: 'Bearer test-token-xyz',
      }),
    }));
  });

  it('does not add Authorization header when not in draft preview mode', () => {
    vi.mocked(isDraftPreviewEnabled).mockReturnValue(false);
    vi.mocked(getPreviewToken).mockReturnValue('test-token-xyz');

    cmsApi.getArticles().subscribe();

    const calledHeaders = (ajax as any).mock.calls[0][0].headers;
    expect(calledHeaders).not.toHaveProperty('Authorization');
  });

  it('uses preview locale when available', () => {
    vi.mocked(getPreviewLocale).mockReturnValue('az');

    cmsApi.getGuides().subscribe();

    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('locale=az'),
      method: 'GET',
    }));
  });

  // The BFF resolves locale from the Accept-Language header rather than the `locale`
  // query param — if the two ever disagree, the BFF silently serves whatever locale
  // Accept-Language carries (e.g. from the browser's Language cookie), ignoring what
  // was actually requested. This is the regression case for that bug.
  it('sets Accept-Language to match the locale query param by default', () => {
    cmsApi.getHeader().subscribe();

    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('locale=en'),
      headers: expect.objectContaining({ 'Accept-Language': 'en' }),
    }));
  });

  it('sets Accept-Language to the preview locale, not the app language, in preview mode', () => {
    i18n.language = 'en';
    vi.mocked(getPreviewLocale).mockReturnValue('az');

    cmsApi.getHeader().subscribe();

    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('locale=az'),
      headers: expect.objectContaining({ 'Accept-Language': 'az' }),
    }));
  });

  it('adds cache-busting param when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);

    cmsApi.getArticles().subscribe();

    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('cache='),
    }));
  });

  it('does not add cache-busting param when preview mode is not enabled', () => {
    cmsApi.getArticles().subscribe();

    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).not.toContain('cache=');
  });

  it('getArticles calls correct url', () => {
    cmsApi.getArticles().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/articles?locale=en'),
      method: 'GET',
    }));
  });

  it('getGuides calls correct url', () => {
    cmsApi.getGuides().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/guides?locale=en'),
    }));
  });

  it('getPublicPage calls correct url', () => {
    cmsApi.getPublicPage().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/home?locale=en'),
    }));
  });

  it('getServices calls correct url', () => {
    cmsApi.getServices().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/services?locale=en'),
    }));
  });

  it('getServiceById calls correct url', () => {
    cmsApi.getServiceById('123').subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/services/123?locale=en'),
    }));
  });

  it('searchCmsContent calls correct url with query', () => {
    cmsApi.searchCmsContent('test').subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/search?query=test&locale=en'),
    }));
  });

  it('getArticles with pagination params calls correct url', () => {
    cmsApi.getArticles({ page: 2, pageSize: 10 }).subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/articles?'),
    }));
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('pagination%5Bpage%5D=2');
    expect(calledUrl).toContain('pagination%5BpageSize%5D=10');
  });

  it('getArticleById calls correct url', () => {
    cmsApi.getArticleById('abc-123').subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/articles/abc-123?locale=en'),
    }));
  });

  it('getRelatedArticles calls correct url with excludeDocumentId', () => {
    cmsApi.getRelatedArticles('doc-456').subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/articles?');
    expect(calledUrl).toContain('filters%5BdocumentId%5D%5B%24ne%5D=doc-456');
  });

  it('getGlobalContentSettings calls correct url', () => {
    cmsApi.getGlobalContentSettings().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/global-content-setting?locale=en'),
    }));
  });

  it('getFooter calls correct url', () => {
    cmsApi.getFooter().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/footer?locale=en'),
    }));
  });

  it('getGuideById calls correct url', () => {
    cmsApi.getGuideById('guide-abc').subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/guides/guide-abc');
    expect(calledUrl).toContain('locale=en');
  });

  it('getGuidesPaginated with params calls correct url', () => {
    cmsApi.getGuidesPaginated({ page: 1, pageSize: 6 }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/guides?');
    expect(calledUrl).toContain('pagination%5Bpage%5D=1');
  });

  it('getGuidesPaginated with video filter adds notNull param', () => {
    cmsApi.getGuidesPaginated({ page: 1, pageSize: 6, filter: 'video' }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5BvideoUrl%5D%5B%24notNull%5D=true');
  });

  it('getGuidesPaginated with articles filter adds null param', () => {
    cmsApi.getGuidesPaginated({ page: 1, pageSize: 6, filter: 'articles' }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5BvideoUrl%5D%5B%24null%5D=true');
  });

  it('getGuidesPaginated without params returns all guides', () => {
    cmsApi.getGuidesPaginated().subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/guides');
    expect(calledUrl).toContain('locale=en');
  });

  it('getServiceCatalog calls correct url', () => {
    cmsApi.getServiceCatalog().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/service-catalog?locale=en'),
    }));
  });

  it('getBusinessEvents calls correct url', () => {
    cmsApi.getBusinessEvents().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/business-events?locale=en'),
    }));
  });

  it('getServiceCategories calls correct url with pageSize', () => {
    cmsApi.getServiceCategories().subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/categories?');
    expect(calledUrl).toContain('pagination%5BpageSize%5D=100');
  });

  it('getServiceProviders calls correct url with pagination', () => {
    cmsApi.getServiceProviders({ page: 1, pageSize: 10 }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/providers?');
    expect(calledUrl).toContain('pagination%5Bpage%5D=1');
  });

  it('getHeader calls correct url', () => {
    cmsApi.getHeader().subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/header?locale=en'),
    }));
  });

  it('getServices with filterBy calls correct url', () => {
    cmsApi.getServices({ filterBy: { field: 'category', documentId: 'cat-1' } }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('/services?');
    expect(calledUrl).toContain('cat-1');
  });

  it('getServices with roleFilter sends every role in the family as $in', () => {
    cmsApi.getServices({ roleFilter: ['business-user', 'business-user-has-stamp'] }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5Broles%5D%5Brole%5D%5B%24in%5D%5B0%5D=business-user&');
    expect(calledUrl).toContain('filters%5Broles%5D%5Brole%5D%5B%24in%5D%5B1%5D=business-user-has-stamp');
  });

  it('getServices with excludeRole sends every role in the family as $not $in', () => {
    cmsApi.getServices({ excludeRole: ['entrepreneur', 'entrepreneur-has-stamp'] }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5B%24not%5D%5Broles%5D%5Brole%5D%5B%24in%5D%5B0%5D=entrepreneur&');
    expect(calledUrl).toContain('filters%5B%24not%5D%5Broles%5D%5Brole%5D%5B%24in%5D%5B1%5D=entrepreneur-has-stamp');
  });

  it('retries with default locale on 404 when current locale is not default', () => {
    i18n.language = 'az';

    const error404 = createAjaxError(404, 'Not Found');
    (ajax as any)
      .mockReturnValueOnce(throwError(() => error404)) // first call: 404
      .mockReturnValueOnce(of({ response: { data: { id: 1 } } })); // retry: success

    let result: any;
    cmsApi.getArticleById('abc-123').subscribe((res) => {
      result = res;
    });

    expect(ajax).toHaveBeenCalledTimes(2);
    expect((ajax as any).mock.calls[0][0].url).toContain('locale=az');
    expect((ajax as any).mock.calls[0][0].headers['Accept-Language']).toBe('az');
    expect((ajax as any).mock.calls[1][0].url).toContain('locale=en');
    expect((ajax as any).mock.calls[1][0].headers['Accept-Language']).toBe('en');
    expect(result.response.data.id).toBe(1);
  });

  it('adds cache-busting param on the default-locale retry when preview mode is enabled', () => {
    i18n.language = 'az';
    vi.mocked(isPreviewEnabled).mockReturnValue(true);

    const error404 = createAjaxError(404, 'Not Found');
    (ajax as any)
      .mockReturnValueOnce(throwError(() => error404)) // first call: 404
      .mockReturnValueOnce(of({ response: { data: { id: 1 } } })); // retry: success

    cmsApi.getArticleById('abc-123').subscribe();

    expect(ajax).toHaveBeenCalledTimes(2);
    expect((ajax as any).mock.calls[1][0].url).toContain('cache=');
  });

  it('does not retry when current locale is already the default', () => {
    i18n.language = 'en';

    const error404 = createAjaxError(404, 'Not Found');
    (ajax as any).mockReturnValueOnce(throwError(() => error404));

    let error: any;
    cmsApi.getArticleById('abc-123').subscribe({
      error: (e) => {
        error = e;
      },
    });

    expect(ajax).toHaveBeenCalledTimes(1);
    expect(error.status).toBe(404);
  });

  it('uses preview locale over i18n.language to decide whether to retry on 404', () => {
    i18n.language = 'en';
    vi.mocked(getPreviewLocale).mockReturnValue('az');

    const error404 = createAjaxError(404, 'Not Found');
    (ajax as any)
      .mockReturnValueOnce(throwError(() => error404)) // first call: 404
      .mockReturnValueOnce(of({ response: { data: { id: 1 } } })); // retry: success

    let result: any;
    cmsApi.getArticleById('abc-123').subscribe((res) => {
      result = res;
    });

    expect(ajax).toHaveBeenCalledTimes(2);
    expect((ajax as any).mock.calls[0][0].url).toContain('locale=az');
    expect((ajax as any).mock.calls[1][0].url).toContain('locale=en');
    expect(result.response.data.id).toBe(1);
  });

  it('does not retry when preview locale is already the default even if i18n.language differs', () => {
    i18n.language = 'az';
    vi.mocked(getPreviewLocale).mockReturnValue('en');

    const error404 = createAjaxError(404, 'Not Found');
    (ajax as any).mockReturnValueOnce(throwError(() => error404));

    let error: any;
    cmsApi.getArticleById('abc-123').subscribe({
      error: (e) => {
        error = e;
      },
    });

    expect(ajax).toHaveBeenCalledTimes(1);
    expect(error.status).toBe(404);
  });

  it('does not retry on non-404 errors', () => {
    i18n.language = 'az';

    const error500 = createAjaxError(500, 'Server Error');
    (ajax as any).mockReturnValueOnce(throwError(() => error500));

    let error: any;
    cmsApi.getServiceById('svc-1').subscribe({
      error: (e) => {
        error = e;
      },
    });

    expect(ajax).toHaveBeenCalledTimes(1);
    expect(error.status).toBe(500);
  });

  it('getArticles with excludeDocumentId adds $ne filter', () => {
    cmsApi.getArticles({ page: 1, pageSize: 10, excludeDocumentId: 'featured-123' }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5BdocumentId%5D%5B%24ne%5D=featured-123');
  });

  it('getArticles without excludeDocumentId does not add $ne filter', () => {
    cmsApi.getArticles({ page: 1, pageSize: 10 }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).not.toContain('filters%5BdocumentId%5D%5B%24ne%5D');
  });

  it('getArticles with undefined excludeDocumentId does not add $ne filter', () => {
    cmsApi.getArticles({ page: 1, pageSize: 10, excludeDocumentId: undefined }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).not.toContain('filters%5BdocumentId%5D%5B%24ne%5D');
  });

  it('getGuidesPaginated with excludeDocumentId adds $ne filter', () => {
    cmsApi.getGuidesPaginated({ page: 1, pageSize: 6, excludeDocumentId: 'guide-456' }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5BdocumentId%5D%5B%24ne%5D=guide-456');
  });

  it('getGuidesPaginated without excludeDocumentId does not add $ne filter', () => {
    cmsApi.getGuidesPaginated({ page: 1, pageSize: 6 }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).not.toContain('filters%5BdocumentId%5D%5B%24ne%5D');
  });

  it('getGuidesPaginated with filter and excludeDocumentId adds both filters', () => {
    cmsApi.getGuidesPaginated({
      page: 1, pageSize: 6, filter: 'video', excludeDocumentId: 'guide-789',
    }).subscribe();
    const calledUrl: string = (ajax as any).mock.calls[0][0].url;
    expect(calledUrl).toContain('filters%5BvideoUrl%5D%5B%24notNull%5D=true');
    expect(calledUrl).toContain('filters%5BdocumentId%5D%5B%24ne%5D=guide-789');
  });
});
