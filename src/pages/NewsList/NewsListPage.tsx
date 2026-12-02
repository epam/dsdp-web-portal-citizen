import React, { useEffect, useMemo } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import Typography from '#web-components/components/Typography';
import NewsCard from 'components/NewsCard';
import FeaturedArticleCard from 'components/FeaturedArticleCard';
import Pagination from 'components/Pagination';
import EmptyState from 'components/EmptyState';
import { ROUTES } from 'constants/routes';
import {
  getArticlesPaginatedRequest,
  getGlobalContentSettingsRequest,
  selectArticles,
  selectArticlesPagination,
  selectArticlesPaginatedIsLoading,
  selectArticlesPaginatedIsLoaded,
  selectFeaturedArticle,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import styles from './NewsListPage.styles';

const DEFAULT_PAGE_SIZE = 10;

const useStyles = makeStyles(styles, { name: 'NewsListPage' });

export default function NewsListPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const articles = useSelector(selectArticles);
  const featuredArticle = useSelector(selectFeaturedArticle);
  const pagination = useSelector(selectArticlesPagination);
  const isLoading = useSelector(selectArticlesPaginatedIsLoading);
  const isLoaded = useSelector(selectArticlesPaginatedIsLoaded);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  useEffect(() => {
    dispatch(getGlobalContentSettingsRequest());
  }, [dispatch, i18n.language]);

  useEffect(() => {
    dispatch(getArticlesPaginatedRequest({
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      excludeDocumentId: featuredArticle?.documentId,
    }));
  }, [dispatch, featuredArticle, page, i18n.language]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const handlePageChange = (newPage: number) => {
    setSearchParams({ page: String(newPage) });
  };

  const regularArticles = useMemo(() => {
    if (page === 1 && featuredArticle) {
      return articles.filter((a) => a.documentId !== featuredArticle.documentId);
    }
    return articles;
  }, [articles, featuredArticle, page]);

  const shouldShowFeaturedArticle = page === 1 && !!featuredArticle;
  const isEmpty = isLoaded && !isLoading && !shouldShowFeaturedArticle && regularArticles.length === 0;

  return (
    <PublicPage error={criticalError} isLoading={isLoading} showGradientBackground>
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('components:breadcrumbs.news') },
        ]}
      />
      <Box className={classes.titleRow}>
        <Typography variant="h2Landing">{t('pages:newsListPage.title')}</Typography>
      </Box>

      <Box className={classes.contentArea}>
        {isEmpty && <EmptyState contentType="news" />}

        {shouldShowFeaturedArticle && featuredArticle && (
          <Box className={classes.featuredSection}>
            <FeaturedArticleCard
              article={featuredArticle}
              onClick={() => navigate(ROUTES.ARTICLE_DESCRIPTION.replace(':articleId', featuredArticle.documentId))}
            />
          </Box>
        )}

        {regularArticles.length > 0 && (
          <Box className={classes.grid}>
            {regularArticles.map((article) => (
              <NewsCard
                key={article.documentId}
                article={article}
                onClick={() => navigate(ROUTES.ARTICLE_DESCRIPTION.replace(':articleId', article.documentId))}
              />
            ))}
          </Box>
        )}

        {pagination && pagination.pageCount > 1 && (
          <Pagination
            page={page}
            pageCount={pagination.pageCount}
            onPageChange={handlePageChange}
          />
        )}
      </Box>
    </PublicPage>
  );
}
