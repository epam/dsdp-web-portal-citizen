import React, { useEffect } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router';
import PublicPage from 'components/Layouts/Public/PublicPage';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import Typography from '#web-components/components/Typography';
import ServiceCatalogTabs from 'components/ServiceCatalogTabs';
import BusinessEventCard from 'components/BusinessEventCard';
import ServiceCategoryCard from 'components/ServiceCategoryCard';
import ServiceProviderCard from 'components/ServiceProviderCard';
import EmptyState from 'components/EmptyState';
import { CatalogCardsSkeleton, CatalogTabsSkeleton } from 'components/CatalogSkeleton';
import { CatalogTabType } from 'api/cms';
import { ROUTES } from 'constants/routes';
import {
  getServiceCatalogRequest,
  getBusinessEventsRequest,
  getServiceCategoriesRequest,
  getServiceProvidersRequest,
  getGlobalContentSettingsRequest,
  selectServiceCatalog,
  selectServiceCatalogIsLoading,
  selectBusinessEvents,
  selectBusinessEventsIsLoading,
  selectBusinessEventsIsLoaded,
  selectServiceCategories,
  selectServiceCategoriesIsLoading,
  selectServiceCategoriesIsLoaded,
  selectServiceProviders,
  selectServiceProvidersIsLoading,
  selectServiceProvidersIsLoaded,
  selectGlobalContentSettings,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import styles from './ServiceCatalogPage.styles';

const useStyles = makeStyles(styles, { name: 'ServiceCatalogPage' });

const VALID_TAB_TYPES: CatalogTabType[] = ['business-event', 'category', 'provider'];
const PROVIDERS_PAGE_SIZE = 100;

const hasServices = (item: { services?: unknown[] | null }) => (item.services?.length ?? 0) > 0;

function buildGroupUrl(groupType: CatalogTabType, documentId: string) {
  return ROUTES.SERVICE_GROUP
    .replace(':groupType', groupType)
    .replace(':groupId', documentId);
}

export default function ServiceCatalogPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const serviceCatalog = useSelector(selectServiceCatalog);
  const isCatalogLoading = useSelector(selectServiceCatalogIsLoading);
  const businessEvents = useSelector(selectBusinessEvents);
  const isEventsLoading = useSelector(selectBusinessEventsIsLoading);
  const isEventsLoaded = useSelector(selectBusinessEventsIsLoaded);
  const serviceCategories = useSelector(selectServiceCategories);
  const isCategoriesLoading = useSelector(selectServiceCategoriesIsLoading);
  const isCategoriesLoaded = useSelector(selectServiceCategoriesIsLoaded);
  const serviceProviders = useSelector(selectServiceProviders);
  const isProvidersLoading = useSelector(selectServiceProvidersIsLoading);
  const isProvidersLoaded = useSelector(selectServiceProvidersIsLoaded);
  const globalContentSettings = useSelector(selectGlobalContentSettings);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  const tabParam = searchParams.get('tab') as CatalogTabType | null;
  const firstTabType = serviceCatalog?.tabs[0]?.type ?? 'business-event';
  const activeTab: CatalogTabType = (tabParam && VALID_TAB_TYPES.includes(tabParam))
    ? tabParam
    : firstTabType;

  const defaultCategoryImage = globalContentSettings?.defaultCategoryImage ?? undefined;
  const defaultProviderImage = globalContentSettings?.defaultProviderImage ?? undefined;

  const handleTabChange = (type: CatalogTabType) => {
    setSearchParams({ tab: type });
  };

  useEffect(() => {
    dispatch(getServiceCatalogRequest());
  }, [dispatch, i18n.language]);

  useEffect(() => {
    if (activeTab === 'business-event') {
      dispatch(getBusinessEventsRequest());
    }
    if (activeTab === 'category') {
      dispatch(getServiceCategoriesRequest());
      dispatch(getGlobalContentSettingsRequest());
    }
    if (activeTab === 'provider') {
      dispatch(getServiceProvidersRequest({ page: 1, pageSize: PROVIDERS_PAGE_SIZE }));
      dispatch(getGlobalContentSettingsRequest());
    }
  }, [dispatch, activeTab, i18n.language]);

  const visibleEvents = businessEvents.filter(hasServices);
  const visibleCategories = serviceCategories.filter(hasServices);
  const visibleProviders = serviceProviders.filter(hasServices);

  const tabState = {
    'business-event': { isLoading: isEventsLoading, isLoaded: isEventsLoaded, count: visibleEvents.length },
    category: { isLoading: isCategoriesLoading, isLoaded: isCategoriesLoaded, count: visibleCategories.length },
    provider: { isLoading: isProvidersLoading, isLoaded: isProvidersLoaded, count: visibleProviders.length },
  }[activeTab];

  // A failed request is neither loading nor loaded, so it leaves the tab without a skeleton and without cards.
  const isActiveTabEmpty = tabState.isLoaded && tabState.count === 0;
  const showList = !tabState.isLoading && !isActiveTabEmpty;

  const listClassName = {
    'business-event': classes.eventList,
    category: classes.categoryList,
    provider: classes.providerList,
  }[activeTab];

  return (
    <PublicPage
      error={criticalError}
      showGradientBackground
      classes={{ root: classes.publicLayoutRoot }}
    >
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('pages:serviceCatalogPage.title') },
        ]}
      />

      <Box className={classes.titleRow}>
        <Typography variant="h1">
          {serviceCatalog?.title ?? t('pages:serviceCatalogPage.title')}
        </Typography>
      </Box>

      {serviceCatalog?.tabs && serviceCatalog.tabs.length > 0 && (
        <Box className={classes.tabsRow}>
          <ServiceCatalogTabs
            tabs={serviceCatalog.tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
        </Box>
      )}

      {!serviceCatalog && isCatalogLoading && (
        <Box className={classes.tabsRow}>
          <CatalogTabsSkeleton />
        </Box>
      )}

      {tabState.isLoading && <CatalogCardsSkeleton variant={activeTab} className={listClassName} />}

      {isActiveTabEmpty && <EmptyState contentType="services" />}

      {showList && activeTab === 'business-event' && (
        <Box key={activeTab} className={classes.eventList}>
          {visibleEvents.map((event, index) => (
            <BusinessEventCard
              key={event.documentId}
              event={event}
              reversed={index % 2 !== 0}
              seeMoreCaption={serviceCatalog?.seeEventServicesCaption}
              onSeeMore={() => navigate(buildGroupUrl('business-event', event.documentId))}
            />
          ))}
        </Box>
      )}

      {showList && activeTab === 'category' && (
        <Box key={activeTab} className={classes.categoryList}>
          {visibleCategories.map((category) => (
            <ServiceCategoryCard
              key={category.documentId}
              category={category}
              availableServicesCaption={serviceCatalog?.availableServicesCaption ?? undefined}
              seeMoreCaption={serviceCatalog?.seeEventServicesCaption}
              defaultCategoryImage={defaultCategoryImage}
              onClick={() => navigate(buildGroupUrl('category', category.documentId))}
            />
          ))}
        </Box>
      )}

      {showList && activeTab === 'provider' && (
        <Box key={activeTab} className={classes.providerList}>
          {visibleProviders.map((provider) => (
            <ServiceProviderCard
              key={provider.documentId}
              provider={provider}
              availableServicesCaption={serviceCatalog?.availableServicesCaption ?? undefined}
              seeMoreCaption={serviceCatalog?.seeEventServicesCaption}
              defaultProviderImage={defaultProviderImage}
              onClick={() => navigate(buildGroupUrl('provider', provider.documentId))}
            />
          ))}
        </Box>
      )}
    </PublicPage>
  );
}
