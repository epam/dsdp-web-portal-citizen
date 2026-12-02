import { describe, it, expect } from 'vitest';
import { RootState } from 'store/rootReducer';
import * as selectors from '../selectors';

describe('cmsContent selectors', () => {
  const mockBlocks = [
    { __component: 'blocks.hero', id: 1, title: 'Hero Title' },
    {
      __component: 'blocks.demo-steps', id: 2, header: { title: 'Demo Steps Title' }, steps: [],
    },
  ];

  const mockState = {
    cmsContent: {
      guides: {
        title: 'G Title', description: 'G Desc', category: 'G Cat', items: [{ id: 1 }],
      },
      services: {
        title: 'S Title', description: 'S Desc', category: 'S Cat', items: [{ id: 2 }],
      },
      articles: {
        title: 'A Title', description: 'A Desc', category: 'A Cat', items: [{ id: 3 }], topItem: { id: 4 },
      },
      currentService: { id: 5 },
      searchResults: { news: [] },
      publicPage: { id: 6, documentId: 'home-doc', blocks: mockBlocks },
    },
    asyncAction: {
      asyncActionMap: {
        'cmsContent/getPublicPage': { isLoading: true },
        'cmsContent/searchCmsContent': { isLoading: false },
      },
    },
  } as unknown as RootState;

  it('selects public page blocks', () => {
    expect(selectors.selectPublicPageBlocks(mockState)).toEqual(mockBlocks);
  });

  it('returns empty array for blocks when publicPage is null', () => {
    const stateNoPage = {
      ...mockState,
      cmsContent: { ...mockState.cmsContent, publicPage: null },
    } as unknown as RootState;
    expect(selectors.selectPublicPageBlocks(stateNoPage)).toEqual([]);
  });

  it('selects guides items', () => {
    expect(selectors.selectGuides(mockState)).toEqual([{ id: 1 }]);
  });

  it('selects loading states', () => {
    expect(selectors.selectPublicPageIsLoading(mockState)).toBe(true);
    expect(selectors.selectSearchResultsLoading(mockState)).toBe(false);
  });

  it('selects search results', () => {
    expect(selectors.selectSearchResults(mockState)).toEqual({ news: [] });
  });
});
