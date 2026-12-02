import React, { useEffect, useMemo } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useParams, Navigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import ServiceItemCard from 'components/ServiceItemCard';
import EmptyState from 'components/EmptyState';
import Skeleton from 'components/Skeleton';
import { CatalogCardsSkeleton } from 'components/CatalogSkeleton';
import { CatalogTabType } from 'api/cms';
import { ROUTES } from 'constants/routes';
import {
  getGroupServicesClean,
  getBusinessEventsRequest,
  getGlobalContentSettingsRequest,
  getGroupServicesRequest,
  getServiceCatalogRequest,
  getServiceCategoriesRequest,
  getServiceProvidersRequest,
  selectBusinessEventByDocumentId,
  selectBusinessEventsIsLoading,
  selectGroupServicesIsLoaded,
  selectGlobalContentSettings,
  selectGroupServices,
  selectGroupServicesIsLoading,
  selectServiceCatalog,
  selectServiceCatalogIsLoading,
  selectServiceCategoryByDocumentId,
  selectServiceCategoriesIsLoading,
  selectServiceProviderByDocumentId,
  selectServiceProvidersIsLoading,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import Typography from '#web-components/components/Typography';
import styles from './ServiceGroupPage.styles';

// The list has no pagination, so a group loads all its services at once.
const GROUP_SERVICES_PAGE_SIZE = 100;

const GROUP_TYPE_TO_FILTER_FIELD: Record<CatalogTabType, string> = {
  'business-event': 'businessEvent',
  category: 'categories',
  provider: 'provider',
};

const VALID_GROUP_TYPES: CatalogTabType[] = ['business-event', 'category', 'provider'];

const useStyles = makeStyles(styles, { name: 'ServiceGroupPage' });

export default function ServiceGroupPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation('components');
  const { groupType, groupId } = useParams<{ groupType: string; groupId: string }>();

  const isValidGroupType = VALID_GROUP_TYPES.includes(groupType as CatalogTabType);
  const catalogTabType = groupType as CatalogTabType;

  const globalContentSettings = useSelector(selectGlobalContentSettings);
  const serviceCatalog = useSelector(selectServiceCatalog);
  const isCatalogLoading = useSelector(selectServiceCatalogIsLoading);
  const groupServices = useSelector(selectGroupServices);
  const isServicesLoading = useSelector(selectGroupServicesIsLoading);
  const isServicesLoaded = useSelector(selectGroupServicesIsLoaded);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  const businessEvent = useSelector(
    useMemo(() => selectBusinessEventByDocumentId(groupId ?? ''), [groupId]),
  );
  const isEventsLoading = useSelector(selectBusinessEventsIsLoading);

  const serviceCategory = useSelector(
    useMemo(() => selectServiceCategoryByDocumentId(groupId ?? ''), [groupId]),
  );
  const isCategoriesLoading = useSelector(selectServiceCategoriesIsLoading);

  const serviceProvider = useSelector(
    useMemo(() => selectServiceProviderByDocumentId(groupId ?? ''), [groupId]),
  );
  const isProvidersLoading = useSelector(selectServiceProvidersIsLoading);

  const groupName = (() => {
    if (catalogTabType === 'business-event') return businessEvent?.name ?? '';
    if (catalogTabType === 'category') return serviceCategory?.name ?? '';
    if (catalogTabType === 'provider') return serviceProvider?.name ?? '';
    return '';
  })();

  const isGroupLoading = (() => {
    if (catalogTabType === 'business-event') return isEventsLoading;
    if (catalogTabType === 'category') return isCategoriesLoading;
    if (catalogTabType === 'provider') return isProvidersLoading;
    return false;
  })();

  useEffect(() => {
    if (!isValidGroupType || !groupId) return;
    dispatch(getServiceCatalogRequest());
    dispatch(getGlobalContentSettingsRequest());
  }, [dispatch, isValidGroupType, groupId, i18n.language]);

  useEffect(() => {
    if (!isValidGroupType || !groupId) return;
    if (catalogTabType === 'business-event') dispatch(getBusinessEventsRequest());
    if (catalogTabType === 'category') dispatch(getServiceCategoriesRequest());
    if (catalogTabType === 'provider') {
      dispatch(getServiceProvidersRequest({ page: 1, pageSize: 999 }));
    }
  }, [dispatch, catalogTabType, isValidGroupType, groupId, i18n.language]);

  useEffect(() => {
    if (!isValidGroupType || !groupId) return;
    dispatch(getGroupServicesRequest({
      page: 1,
      pageSize: GROUP_SERVICES_PAGE_SIZE,
      filterBy: {
        field: GROUP_TYPE_TO_FILTER_FIELD[catalogTabType],
        documentId: groupId,
      },
    }));
  }, [dispatch, catalogTabType, groupId, isValidGroupType, i18n.language]);

  useEffect(() => {
    return function cleanup() {
      dispatch(getGroupServicesClean());
    };
  }, [dispatch]);

  if (!isValidGroupType) {
    return <Navigate to={ROUTES.SERVICE_CATALOG} replace />;
  }

  const isLoading = isCatalogLoading || isGroupLoading || isServicesLoading;

  return (
    <PublicPage
      error={criticalError}
      showGradientBackground
      classes={{ root: classes.publicLayoutRoot }}
    >
      <EntityBreadcrumbs
        // crumbs whose names are still loading stay hidden instead of showing empty links
        items={[
          { label: t('breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: serviceCatalog?.title ?? '', path: ROUTES.SERVICE_CATALOG },
          { label: groupName },
        ].filter(({ label }) => label)}
      />

      <Box className={classes.titleRow}>
        {!groupName && isLoading
          ? <Skeleton width={218} height={24} className={classes.titleSkeleton} />
          : <Typography variant="h1">{groupName}</Typography>}
      </Box>

      {isServicesLoading && <CatalogCardsSkeleton variant="service" className={classes.serviceList} />}

      {isServicesLoaded && !isServicesLoading
      && (groupServices.length === 0 ? (
        <EmptyState contentType="services" fallbackPath={ROUTES.SERVICE_CATALOG} />
      ) : (
        <Box className={classes.serviceList}>
          {groupServices.map((service) => (
            <ServiceItemCard
              key={service.documentId}
              service={service}
              defaultImage={globalContentSettings?.defaultServiceImage}
            />
          ))}
        </Box>
      ))}
    </PublicPage>
  );
}
