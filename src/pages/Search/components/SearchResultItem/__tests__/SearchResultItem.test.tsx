import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import type { SearchResultItem as SearchResultItemType } from 'api/search';

import SearchResultItem from '../SearchResultItem';

const mockNavigate = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

vi.mock('constants/routes', () => ({
  APP_URL_PREFIX: '',
  ROUTES: {
    SERVICE_DESCRIPTION: '/services/:serviceId',
    GUIDE_DESCRIPTION: '/guides/:guideId',
    ARTICLE_DESCRIPTION: '/articles/:articleId',
  },
}));

const buildItem = (overrides: Partial<SearchResultItemType> = {}): SearchResultItemType => ({
  documentId: 'service-1-en',
  title: 'Business License',
  description: '',
  type: 'service',
  category: null,
  publishedAt: null,
  ...overrides,
});

const getTitleButton = () => screen.getByRole('button');
const getDescription = () => document.querySelector('[data-result-id="search-result-description"]');

describe('SearchResultItem', () => {
  const openSpy = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('open', openSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('type label and title', () => {
    it('renders the type label for a service result', () => {
      render(<SearchResultItem item={buildItem({ type: 'service' })} />);
      expect(screen.getByText('pages:searchPage.resultType.service')).toBeInTheDocument();
    });

    it('renders the type label for a guide result', () => {
      render(<SearchResultItem item={buildItem({ type: 'guide', documentId: 'guide-1-en' })} />);
      expect(screen.getByText('pages:searchPage.resultType.guide')).toBeInTheDocument();
    });

    it('renders the type label for a news result', () => {
      render(<SearchResultItem item={buildItem({ type: 'news', documentId: 'news-1-en' })} />);
      expect(screen.getByText('pages:searchPage.resultType.news')).toBeInTheDocument();
    });

    it('renders the plain title text in the data attribute', () => {
      render(<SearchResultItem item={buildItem({ title: 'Business License' })} />);
      expect(getTitleButton()).toHaveAttribute('data-result-text', 'Business License');
    });

    it('renders highlighted title segments as <mark> elements and strips them from the data attribute', () => {
      render(<SearchResultItem item={buildItem({ title: 'Business <mark>License</mark>' })} />);
      const marked = screen.getByText('License');
      expect(marked.tagName).toBe('MARK');
      expect(getTitleButton()).toHaveAttribute('data-result-text', 'Business License');
    });
  });

  describe('navigation on click', () => {
    it('navigates to the service description when a service is clicked', () => {
      render(<SearchResultItem item={buildItem({ type: 'service', documentId: 'service-42-en' })} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).toHaveBeenCalledWith('/services/42');
    });

    it('navigates to the guide description when a guide is clicked', () => {
      render(<SearchResultItem item={buildItem({ type: 'guide', documentId: 'guide-7-en' })} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).toHaveBeenCalledWith('/guides/7');
    });

    it('navigates to the article description when a news result is clicked', () => {
      render(<SearchResultItem item={buildItem({ type: 'news', documentId: 'news-9-en' })} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).toHaveBeenCalledWith('/articles/9');
    });

    it('keeps a two-part documentId intact when building the target url', () => {
      render(<SearchResultItem item={buildItem({ type: 'service', documentId: 'service-1' })} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).toHaveBeenCalledWith('/services/service-1');
    });

    it('preserves hyphenated ids from a compound documentId', () => {
      render(<SearchResultItem item={buildItem({ type: 'service', documentId: 'service-abc-def-en' })} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).toHaveBeenCalledWith('/services/abc-def');
    });

    it('opens an external url in a new tab instead of navigating', () => {
      render(<SearchResultItem item={buildItem({ url: 'https://example.com/page' })} />);
      fireEvent.click(getTitleButton());
      expect(openSpy).toHaveBeenCalledWith('https://example.com/page', '_blank', 'noopener,noreferrer');
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('navigates for an internal (non-http) url', () => {
      render(<SearchResultItem item={buildItem({ url: '/internal/path' })} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).toHaveBeenCalledWith('/internal/path');
      expect(openSpy).not.toHaveBeenCalled();
    });

    it('does nothing when the target cannot be resolved', () => {
      const item = buildItem({ type: 'unknown' as SearchResultItemType['type'], url: null });
      render(<SearchResultItem item={item} />);
      fireEvent.click(getTitleButton());
      expect(mockNavigate).not.toHaveBeenCalled();
      expect(openSpy).not.toHaveBeenCalled();
    });
  });

  describe('description formatting', () => {
    it('does not render a description block when there is no description', () => {
      render(<SearchResultItem item={buildItem({ description: '' })} />);
      expect(getDescription()).toBeNull();
    });

    it('renders a short plain description wrapped in ellipses with a lowercased first character', () => {
      render(<SearchResultItem item={buildItem({ description: 'Apply for a business license here' })} />);
      const description = getDescription();
      expect(description).not.toBeNull();
      expect(description?.getAttribute('data-result-text')).toBe('... apply for a business license here ...');
    });

    it('renders highlighted segments inside the description', () => {
      render(<SearchResultItem item={buildItem({ description: 'Apply for a <mark>business</mark> license' })} />);
      const marked = screen.getByText('business');
      expect(marked.tagName).toBe('MARK');
      expect(getDescription()?.getAttribute('data-result-text')).not.toContain('<mark>');
    });

    it('truncates a long description and shifts the window to the first match', () => {
      const filler = 'a'.repeat(300);
      const description = `${filler} <mark>keyword</mark> and some trailing text`;
      render(<SearchResultItem item={buildItem({ description })} />);
      const text = getDescription()?.getAttribute('data-result-text') ?? '';
      expect(text).toContain('...');
      expect(text).not.toContain('<mark>');
      expect(text).toContain('keyword');
      expect(text.length).toBeLessThan(description.length);
      expect(screen.getByText('keyword').tagName).toBe('MARK');
    });

    it('closes an open <mark> when truncation cuts through a highlight', () => {
      const description = `${'x'.repeat(210)}<mark>${'y'.repeat(40)}</mark>`;
      render(<SearchResultItem item={buildItem({ description })} />);
      const marks = document.querySelectorAll('[data-result-id="search-result-description"] mark');
      expect(marks.length).toBeGreaterThan(0);
      expect(getDescription()?.getAttribute('data-result-text')).not.toContain('<');
    });

    it('shifts the window without a word boundary when there are no spaces before the match', () => {
      const description = `${'a'.repeat(300)}<mark>match</mark>`;
      render(<SearchResultItem item={buildItem({ description })} />);
      expect(getDescription()?.getAttribute('data-result-text')).toContain('match');
      expect(screen.getByText('match').tagName).toBe('MARK');
    });

    it('handles an unterminated tag in the highlight markup', () => {
      const description = 'Find a <mark>match</mark> and < keep going';
      render(<SearchResultItem item={buildItem({ description })} />);
      expect(getDescription()).not.toBeNull();
      expect(screen.getByText('match').tagName).toBe('MARK');
    });
  });
});
