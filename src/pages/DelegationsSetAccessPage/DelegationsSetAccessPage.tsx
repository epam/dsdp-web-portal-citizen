import { Box, makeStyles } from '@material-ui/core';
import React, { useEffect, useMemo, useState } from 'react';
import StandardLayout from 'components/Layouts/Standard';
import { NavLink as RouterNavLink, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ROUTES } from 'constants/routes';
import { useDispatch, useSelector } from 'react-redux';
import { ErrorInfo } from '#shared/types/common';
import {
  getDelegationRequest,
  getDelegationServicesRequest,
  getDelegationClean,
  getDelegationServicesClean,
  selectCurrentDelegation,
  selectDelegationServices,
  selectGetDelegationError,
  selectSetDelegationServicesIsLoading,
  selectDeleteDelegationServicesIsLoading,
  selectToggleServiceLoadingIds,
  setDelegationServicesRequest,
  deleteDelegationServicesRequest,
  toggleDelegationServiceRequest,
  updateDelegationServicePeriodRequest,
  updateDelegationServicePeriodClean,
  selectUpdateDelegationServicePeriodIsLoading,
  selectUpdateServicePeriodSuccess,
} from 'store/delegations';
import EmployeeCard from 'components/Delegations/components/EmployeeCard';
import SetPeriodModal, { SetPeriodFormValues } from 'components/Delegations/components/SetPeriodModal';
import styles from './DelegationsSetAccessPage.styles';
import DelegationServiceControlPanel from './components/DelegationServiceControlPanel';

const useStyles = makeStyles(styles, { name: 'DelegationsSetAccessPage' });

export default function DelegationsSetAccessPage() {
  const { t, i18n } = useTranslation('pages');
  const classes = useStyles();
  const dispatch = useDispatch();
  const { delegationId } = useParams<{ delegationId: string }>();
  const currentDelegation = useSelector(selectCurrentDelegation);
  const delegationServices = useSelector(selectDelegationServices);
  const delegationError = useSelector(selectGetDelegationError);
  const isSettingServices = useSelector(selectSetDelegationServicesIsLoading);
  const isDeletingServices = useSelector(selectDeleteDelegationServicesIsLoading);
  const isUpdating = isSettingServices || isDeletingServices;
  const toggleServiceLoadingIds = useSelector(selectToggleServiceLoadingIds);

  const isUpdatingPeriod = useSelector(selectUpdateDelegationServicePeriodIsLoading);
  const updatePeriodSuccess = useSelector(selectUpdateServicePeriodSuccess);

  const [editPeriodServiceId, setEditPeriodServiceId] = useState<string | null>(null);
  const editPeriodService = useMemo(
    () => delegationServices?.find((s) => s.serviceId === editPeriodServiceId) ?? null,
    [editPeriodServiceId, delegationServices],
  );

  const handleAllowAll = () => {
    if (!delegationId || !delegationServices || !currentDelegation) return;
    dispatch(setDelegationServicesRequest({
      delegationId,
      services: delegationServices.map(({ serviceId, serviceName }) => ({ serviceId, serviceName })),
      version: currentDelegation.version,
    }));
  };

  const handleDisallowAll = () => {
    if (!delegationId || !currentDelegation) return;
    dispatch(deleteDelegationServicesRequest({ delegationId, version: currentDelegation.version }));
  };

  const handleSingleServiceToggle = (serviceId: string, enabled: boolean) => {
    if (!delegationId || !currentDelegation) return;
    dispatch(toggleDelegationServiceRequest({
      delegationId, serviceId, enabled, version: currentDelegation.version,
    }));
  };

  const handleEditPermissionPeriod = (serviceId: string) => {
    dispatch(updateDelegationServicePeriodClean());
    setEditPeriodServiceId(serviceId);
  };

  const handleClosePeriodModal = () => {
    setEditPeriodServiceId(null);
  };

  const handleConfirmPeriodModal = ({ startDate, endDate }: SetPeriodFormValues) => {
    if (!delegationId || !editPeriodServiceId || !currentDelegation) return;
    dispatch(updateDelegationServicePeriodRequest({
      delegationId,
      serviceId: editPeriodServiceId,
      startDate,
      endDate,
      version: currentDelegation.version,
    }));
  };

  useEffect(() => {
    if (updatePeriodSuccess) {
      setEditPeriodServiceId(null);
      dispatch(updateDelegationServicePeriodClean());
    }
  }, [updatePeriodSuccess, dispatch]);

  useEffect(() => {
    if (delegationId) {
      dispatch(getDelegationRequest({ delegationId }));
      dispatch(getDelegationServicesRequest({ delegationId }));
    }

    return () => {
      dispatch(getDelegationClean());
      dispatch(getDelegationServicesClean());
    };
  }, [delegationId, dispatch, i18n.language]);

  return (
    <StandardLayout
      title={t('delegations.setAccess.title')}
      backLink={{ title: t('delegations.toDelegations'), path: ROUTES.DELEGATIONS, RouterNavLink }}
      error={delegationError as ErrorInfo | undefined}
    >
      {currentDelegation && (
        <Box className={classes.container}>
          <EmployeeCard readonly data={currentDelegation} />
          <DelegationServiceControlPanel
            services={delegationServices ?? []}
            disabled={isUpdating}
            toggleServiceLoadingIds={toggleServiceLoadingIds}
            handleSingleServiceToggle={handleSingleServiceToggle}
            handleEditPermissionPeriod={handleEditPermissionPeriod}
            handleAllowAll={handleAllowAll}
            handleDisallowAll={handleDisallowAll}
          />
          <SetPeriodModal
            isOpen={editPeriodServiceId !== null}
            serviceName={editPeriodService?.serviceName ?? ''}
            startDate={editPeriodService?.startDate ?? null}
            endDate={editPeriodService?.endDate ?? null}
            onClose={handleClosePeriodModal}
            onConfirm={handleConfirmPeriodModal}
            isLoading={isUpdatingPeriod}
          />
        </Box>
      )}
    </StandardLayout>
  );
}
