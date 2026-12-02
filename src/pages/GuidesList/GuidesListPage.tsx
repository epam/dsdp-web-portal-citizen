import React, { useEffect, useMemo } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import TabNav from 'components/TabNav';
import useAuthentication from 'hooks/useAuthentication';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import GuideCard from 'components/GuideCard';
import FeaturedGuideCard from 'components/FeaturedGuideCard';
import Pagination from 'components/Pagination';
import EmptyState from 'components/EmptyState';
import { ROUTES } from 'constants/routes';
import {
  getGuidesPaginatedRequest,
  getGlobalContentSettingsRequest,
  selectGuides,
  selectGuidesPagination,
  selectGuidesPaginatedIsLoading,
  selectGuidesPaginatedIsLoaded,
  selectFeaturedGuide,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import Typography from '#web-components/components/Typography';
import styles from './GuidesListPage.styles';

const DEFAULT_PAGE_SIZE = 6;

const GUIDE_TABS = ['all', 'video', 'articles'] as const;
type GuideTab = typeof GUIDE_TABS[number];

const useStyles = makeStyles(styles, { name: 'GuidesListPage' });

const isFeaturedGuideVisibleForTab = (
  featuredGuide: { videoUrl?: string | null } | null,
  tab: GuideTab,
): boolean => {
  if (!featuredGuide) return false;

  const isVideoGuide = !!featuredGuide.videoUrl;

  if (tab === 'all') return true;
  if (tab === 'video') return isVideoGuide;
  if (tab === 'articles') return !isVideoGuide;

  return false;
};

export default function GuidesListPage() {
  const auth = useAuthentication();
  const classes = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);
  const page = Number(searchParams.get('page')) || 1;
  const tab = (searchParams.get('tab') || 'all') as GuideTab;
  const guides = useSelector(selectGuides);
  const featuredGuide = useSelector(selectFeaturedGuide);
  const pagination = useSelector(selectGuidesPagination);
  const isLoading = useSelector(selectGuidesPaginatedIsLoading);
  const isLoaded = useSelector(selectGuidesPaginatedIsLoaded);

  const shouldShowFeaturedGuide = useMemo(() => {
    return page === 1 && isFeaturedGuideVisibleForTab(featuredGuide, tab);
  }, [featuredGuide, page, tab]);

  const excludeDocumentId = useMemo(() => {
    return isFeaturedGuideVisibleForTab(featuredGuide, tab) ? featuredGuide?.documentId : undefined;
  }, [featuredGuide, tab]);

  useEffect(() => {
    dispatch(getGlobalContentSettingsRequest());
  }, [dispatch, i18n.language]);

  useEffect(() => {
    dispatch(getGuidesPaginatedRequest({
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      filter: tab,
      excludeDocumentId,
    }));
  }, [dispatch, excludeDocumentId, page, tab, i18n.language]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const regularGuides = useMemo(() => {
    if (shouldShowFeaturedGuide && featuredGuide) {
      return guides.filter((g) => g.documentId !== featuredGuide.documentId);
    }
    return guides;
  }, [guides, featuredGuide, shouldShowFeaturedGuide]);

  const isEmpty = isLoaded && !isLoading && !shouldShowFeaturedGuide && regularGuides.length === 0;

  const handlePageChange = (newPage: number) => {
    setSearchParams({ page: String(newPage), tab });
  };

  const handleTabChange = (newTab: GuideTab) => {
    setSearchParams({ page: '1', tab: newTab });
  };

  return (
    <PublicPage error={criticalError} onLoginClick={auth.login} isLoading={isLoading} showGradientBackground>
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('components:breadcrumbs.guides') },
        ]}
      />
      <Box className={classes.titleRow}>
        <Typography variant="h2Landing">{t('pages:guidesListPage.title')}</Typography>
      </Box>

      <TabNav
        tabs={GUIDE_TABS.map((tabKey) => ({ key: tabKey, label: t(`pages:guidesListPage.tabs.${tabKey}`) }))}
        activeTab={tab}
        onTabChange={(key) => handleTabChange(key as GuideTab)}
        className={classes.tabs}
      />

      <Box className={classes.contentArea}>
        {isEmpty && <EmptyState contentType="guides" />}

        {shouldShowFeaturedGuide && featuredGuide && (
          <Box className={classes.featuredSection}>
            <FeaturedGuideCard
              guide={featuredGuide}
              onClick={() => navigate(ROUTES.GUIDE_DESCRIPTION.replace(':guideId', featuredGuide.documentId))}
            />
          </Box>
        )}

        {regularGuides.length > 0 && (
          <Box className={classes.grid}>
            {regularGuides.map((guide, index) => (
              <GuideCard
                key={guide.documentId}
                title={guide.title}
                timeToRead={guide.timeToRead}
                duration={guide.duration}
                categories={guide.categories}
                isVideo={!!guide.videoUrl}
                isEven={index % 2 === 0}
                onActionClick={() => navigate(ROUTES.GUIDE_DESCRIPTION.replace(':guideId', guide.documentId))}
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
