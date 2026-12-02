import React, { useEffect, useRef } from 'react';
import {
  Box, makeStyles, useMediaQuery, useTheme,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import PublicError from 'pages/PublicError';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import {
  searchPageRequest,
  searchPageLoadMoreRequest,
  getServiceCategoriesRequest,
  selectSearchPageItems,
  selectSearchPageLoading,
  selectSearchPageLoaded,
  selectSearchPageHasMore,
  selectSearchPageLoadMoreLoading,
  selectSearchPageSearchAfter,
  selectSearchPageError,
  selectServiceCategories,
} from 'store/cmsContent';
import { SEARCH_PAGE_SIZE } from 'api/search';
import type { SearchPublishedFilter } from 'api/search';
import { ERROR_TYPE } from '#shared/types/common';
import { isSearchQueryValid } from 'utils/searchQuery';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import SearchInput from 'components/SearchInput';
import SearchResultItem from './components/SearchResultItem';
import FilterBar, { TypeFilterValue } from './components/FilterBar';
import ServiceBanner from './components/ServiceBanner';
import SearchEmptyState from './components/SearchEmptyState';
import styles from './SearchPage.styles';

const MIN_SEARCH_RESULTS_MOBILE_LENGTH = 5;
const TYPE_VALUES: TypeFilterValue[] = ['all', 'service', 'guide', 'news'];
const PUBLISHED_VALUES: SearchPublishedFilter[] = ['all', 'week', 'month', 'year'];

const isTypeFilterValue = (value: string): value is TypeFilterValue => (
  TYPE_VALUES.includes(value as TypeFilterValue)
);
const isPublishedValue = (value: string): value is SearchPublishedFilter => (
  PUBLISHED_VALUES.includes(value as SearchPublishedFilter)
);

const useStyles = makeStyles(styles, { name: 'SearchPage' });

export default function SearchPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();
  const auth = useAuthentication();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('tabletL'));

  const query = searchParams.get('q') ?? '';
  const typeParam = searchParams.get('type') ?? 'all';
  const publishedParam = searchParams.get('published') ?? 'all';
  const category = searchParams.get('category') || null;

  const type: TypeFilterValue = isTypeFilterValue(typeParam) ? typeParam : 'all';
  const published: SearchPublishedFilter = isPublishedValue(publishedParam) ? publishedParam : 'all';

  const items = useSelector(selectSearchPageItems);
  const isLoading = useSelector(selectSearchPageLoading);
  const isLoaded = useSelector(selectSearchPageLoaded);
  const hasMore = useSelector(selectSearchPageHasMore);
  const isLoadingMore = useSelector(selectSearchPageLoadMoreLoading);
  const searchAfter = useSelector(selectSearchPageSearchAfter);
  const searchError = useSelector(selectSearchPageError);
  const categoryOptions = useSelector(selectServiceCategories);

  const prevLanguageRef = useRef(i18n.language);

  useEffect(() => {
    if (prevLanguageRef.current !== i18n.language) {
      prevLanguageRef.current = i18n.language;
      setSearchParams(new URLSearchParams());
    }
  }, [i18n.language, setSearchParams]);

  useEffect(() => {
    dispatch(getServiceCategoriesRequest());
  }, [dispatch, i18n.language]);

  useEffect(() => {
    if (!isSearchQueryValid(query)) return;
    dispatch(searchPageRequest({
      query,
      type,
      category: category || undefined,
      published,
    }));
  }, [dispatch, query, type, category, published]);

  const updateSearchParams = (next: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    setSearchParams(params);
  };

  const handleSearch = (value: string) => {
    updateSearchParams({ q: value });
  };

  const handleTypeChange = (next: TypeFilterValue) => {
    updateSearchParams({ type: next === 'all' ? null : next });
  };

  const handleCategoryChange = (next: string | null) => {
    updateSearchParams({ category: next });
  };

  const handlePublishedChange = (next: SearchPublishedFilter) => {
    updateSearchParams({ published: next === 'all' ? null : next });
  };

  const hasActiveFilters = type !== 'all' || !!category || published !== 'all';

  const handleResetFilters = () => {
    updateSearchParams({ type: null, category: null, published: null });
  };

  const handleShowMore = () => {
    if (!searchAfter) return;
    dispatch(searchPageLoadMoreRequest({
      query,
      type,
      category: category || undefined,
      published,
      searchAfter,
    }));
  };

  const hasValidQuery = isSearchQueryValid(query);
  const hasCriticalError = hasValidQuery && searchError?.type === ERROR_TYPE.CRITICAL;
  const showInitial = !hasValidQuery;
  const showEmpty = !hasCriticalError && hasValidQuery && isLoaded && !isLoading && items.length === 0;
  const showResults = !hasCriticalError && hasValidQuery && items.length > 0;
  const showFilterBar = !hasCriticalError && !showInitial && !(showEmpty && !hasActiveFilters);

  return (
    <PublicPage
      onLoginClick={auth.login}
      isLoading={isLoading}
      showGradientBackground
      classes={{ content: classes.pageContent }}
    >
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('components:breadcrumbs.search') },
        ]}
      />
      <Box className={classes.titleRow}>
        <Typography variant="h2Landing">{t('pages:searchPage.title')}</Typography>
      </Box>

      <Box className={classes.layout}>
        <Box className={classes.resultsColumn}>
          <Box className={classes.searchControls}>
            <Box>
              <SearchInput
                placeholder={t('pages:login.searchPlaceholder')}
                value={query}
                onSubmit={handleSearch}
                disableMaxWidth
              />
            </Box>

            {showFilterBar && (
              <Box>
                <FilterBar
                  type={type}
                  category={category}
                  categoryOptions={categoryOptions}
                  published={published}
                  onTypeChange={handleTypeChange}
                  onCategoryChange={handleCategoryChange}
                  onPublishedChange={handlePublishedChange}
                />
              </Box>
            )}
          </Box>

          {hasCriticalError ? (
            <>
              <Box className={classes.errorWrapper}>
                <PublicError />
              </Box>
              {isMobile && <ServiceBanner />}
            </>
          ) : (
            <>
              {showInitial && <SearchEmptyState initial />}

              {showEmpty && (
                <SearchEmptyState
                  hasActiveFilters={hasActiveFilters}
                  onResetFilters={handleResetFilters}
                />
              )}

              {isMobile && (showInitial || showEmpty) && <ServiceBanner />}

              {showResults && (
                <Box className={classes.resultsList}>
                  {isMobile && items.length > MIN_SEARCH_RESULTS_MOBILE_LENGTH ? (
                    <>
                      {items.slice(0, MIN_SEARCH_RESULTS_MOBILE_LENGTH).map((item) => (
                        <SearchResultItem key={item.documentId} item={item} />
                      ))}
                      <ServiceBanner />
                      {items.slice(MIN_SEARCH_RESULTS_MOBILE_LENGTH).map((item) => (
                        <SearchResultItem key={item.documentId} item={item} />
                      ))}
                    </>
                  ) : (
                    <>
                      {items.map((item) => (
                        <SearchResultItem key={item.documentId} item={item} />
                      ))}
                      {isMobile && <ServiceBanner />}
                    </>
                  )}
                </Box>
              )}

              {hasValidQuery && hasMore && items.length >= SEARCH_PAGE_SIZE && (
                <Box className={classes.showMoreWrapper}>
                  <Button
                    variant={ButtonVariants.secondary}
                    size="large"
                    onClick={handleShowMore}
                    disabled={isLoadingMore}
                  >
                    {t('pages:searchPage.showMore')}
                  </Button>
                </Box>
              )}
            </>
          )}
        </Box>

        <Box className={classes.sidebarColumn}>
          {!isMobile && <ServiceBanner />}
        </Box>
      </Box>
    </PublicPage>
  );
}
