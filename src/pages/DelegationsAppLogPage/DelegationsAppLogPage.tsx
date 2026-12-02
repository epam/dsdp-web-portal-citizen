import React, { useCallback, useEffect } from 'react';
import { ROUTES } from 'constants/routes';
import {
  NavLink as RouterNavLink, useNavigate, useParams, useLocation,
} from 'react-router';
import { ErrorInfo } from '#shared/types/common';
import StandardLayout from 'components/Layouts/Standard';
import EmployeeCard from 'components/Delegations/components/EmployeeCard';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import {
  getDelegationClean,
  getDelegationRequest, getDelegationServicesClean,
  getDelegationServicesRequest, removeDelegationRequest,
  selectCurrentDelegation,
  selectGetDelegationError, selectRemoveDelegationIsLoading,
  getDelegationRuntimeInstancesCountRequest,
  getDelegationRuntimeInstancesCountClean,
  selectDelegationRuntimeInstancesCount,
} from 'store/delegations';
import RemoveEmployeeModal from 'components/Delegations/components/RemoveEmployeeModal';
import Tabs, { TabPanel } from '#web-components/components/Tabs';
import { DelegationAppLogTabs, TAB_QUERY_PARAM } from 'constants/tabs';
import { FilterParams } from '#web-components/types/table';
import {
  getDelegationAppLogClean,
  getDelegationHistoryTasksRequest,
  getDelegationProcessInstancesRequest,
  selectDelegationHistoryTasks,
  selectDelegationHistoryTasksFilterParams,
  selectDelegationHistoryTasksIsLoading,
  selectDelegationProcessInstances,
  selectDelegationProcessInstancesFilterParams,
  selectDelegationProcessInstancesIsLoading,
} from 'store/delegationAppLog';
import DelegationProcessInstancesTable from 'components/Delegations/components/DelegationProcessInstancesTable';
import DelegationHistoryTasksTable from 'components/Delegations/components/DelegationHistoryTasksTable';
import { makeStyles } from '@material-ui/core';
import styles from './DelegationsAppLogPage.styles';

const useStyles = makeStyles(styles, { name: 'DelegationsAppLogPage' });

export default function DelegationsAppLogPage() {
  const { t } = useTranslation('pages');
  const classes = useStyles();
  const dispatch = useDispatch();
  const { delegationId } = useParams<{ delegationId: string }>();
  const currentDelegation = useSelector(selectCurrentDelegation);
  const delegationError = useSelector(selectGetDelegationError);
  const isRemoveLoading = useSelector(selectRemoveDelegationIsLoading);
  const runtimeInstancesCount = useSelector(selectDelegationRuntimeInstancesCount);

  const navigate = useNavigate();
  const location = useLocation();

  const processInstances = useSelector(selectDelegationProcessInstances);
  const processInstancesFilterParams = useSelector(selectDelegationProcessInstancesFilterParams);
  const processInstancesIsLoading = useSelector(selectDelegationProcessInstancesIsLoading);

  const historyTasks = useSelector(selectDelegationHistoryTasks);
  const historyTasksFilterParams = useSelector(selectDelegationHistoryTasksFilterParams);
  const historyTasksIsLoading = useSelector(selectDelegationHistoryTasksIsLoading);

  const [isRemoveModalOpen, setIsRemoveModalOpen] = React.useState(false);

  const handleOpenRemoveModal = useCallback(() => {
    setIsRemoveModalOpen(true);
    if (delegationId) {
      dispatch(getDelegationRuntimeInstancesCountRequest({ delegationId }));
    }
  }, [dispatch, delegationId]);

  const handleCloseRemoveModal = useCallback(() => {
    setIsRemoveModalOpen(false);
    dispatch(getDelegationRuntimeInstancesCountClean());
  }, [dispatch]);

  const handleConfirmRemove = useCallback(() => {
    if (!currentDelegation?.id) return;
    dispatch(removeDelegationRequest({ delegationId: currentDelegation.id, version: currentDelegation.version }));
    dispatch(getDelegationRuntimeInstancesCountClean());
    setIsRemoveModalOpen(false);
  }, [dispatch, currentDelegation]);

  const handleTabChange = useCallback((search: string) => {
    navigate({ search });
  }, [navigate]);

  const handleFetchProcessInstances = useCallback((
    filterParams: FilterParams,
    isInitialRequest?: boolean,
  ) => {
    if (!delegationId) return;
    dispatch(getDelegationProcessInstancesRequest({ delegationId, filterParams, isInitialRequest }));
  }, [dispatch, delegationId]);

  const handleFetchHistoryTasks = useCallback((
    filterParams: FilterParams,
    isInitialRequest?: boolean,
  ) => {
    if (!delegationId) return;
    dispatch(getDelegationHistoryTasksRequest({ delegationId, filterParams, isInitialRequest }));
  }, [dispatch, delegationId]);

  useEffect(() => {
    if (delegationId) {
      dispatch(getDelegationRequest({ delegationId }));
      dispatch(getDelegationServicesRequest({ delegationId }));
    }

    return () => {
      dispatch(getDelegationClean());
      dispatch(getDelegationServicesClean());
      dispatch(getDelegationAppLogClean());
    };
  }, [delegationId, dispatch]);

  return (
    <StandardLayout
      title={t('delegations.appLog.title')}
      backLink={{ title: t('delegations.toDelegations'), path: ROUTES.DELEGATIONS, RouterNavLink }}
      error={delegationError as ErrorInfo | undefined}
    >
      {currentDelegation && (
      <EmployeeCard
        readonly={false}
        data={currentDelegation}
        hideServiceInfo
        handleSetAccessButtonClick={() => navigate(
          ROUTES.DELEGATIONS_SET_ACCESS.replace(':delegationId', currentDelegation.id),
        )}
        removeEmployee={handleOpenRemoveModal}
      />
      )}
      <Tabs
        classes={{ tabs: classes.tabsContainer, tabRoot: classes.tabRoot }}
        tabQueryParam={TAB_QUERY_PARAM}
        onTabChange={handleTabChange}
        queryString={location.search}
      >
        <TabPanel
          title={t('delegations.appLog.tabs.activeApplications')}
          code={DelegationAppLogTabs.applications}
        >
          <DelegationProcessInstancesTable
            processInstances={processInstances}
            filterParams={processInstancesFilterParams}
            isLoading={processInstancesIsLoading}
            delegationId={delegationId ?? ''}
            onFetch={handleFetchProcessInstances}
          />
        </TabPanel>
        <TabPanel
          title={t('delegations.appLog.tabs.applicationHistory')}
          code={DelegationAppLogTabs.history}
        >
          <DelegationHistoryTasksTable
            historyTasks={historyTasks}
            filterParams={historyTasksFilterParams}
            isLoading={historyTasksIsLoading}
            delegationId={delegationId ?? ''}
            onFetch={handleFetchHistoryTasks}
          />
        </TabPanel>
      </Tabs>
      <RemoveEmployeeModal
        isOpen={isRemoveModalOpen}
        onClose={handleCloseRemoveModal}
        onConfirm={handleConfirmRemove}
        onAppLog={handleCloseRemoveModal}
        servicesCount={runtimeInstancesCount ?? 0}
        isLoading={isRemoveLoading}
      />
    </StandardLayout>
  );
}
