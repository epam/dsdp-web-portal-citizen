import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import StandardLayout from 'components/Layouts/Standard';
import { useTranslation } from 'react-i18next';
import { ROUTES } from 'constants/routes';
import { NavLink as RouterNavLink, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  employeeLookupRequest,
  employeeLookupClean,
  createDelegationRequest,
  createDelegationClean,
  removeDelegationRequest,
  removeDelegationClean,
  selectFoundEmployee,
  selectEmployeeLookupIsLoading,
  selectEmployeeLookupErrorBannerText,
  selectRemoveDelegationIsLoading,
  getDelegationRuntimeInstancesCountRequest,
  getDelegationRuntimeInstancesCountClean,
  selectDelegationRuntimeInstancesCount,
} from 'store/delegations';
import RemoveEmployeeModal from 'components/Delegations/components/RemoveEmployeeModal';
import AddEmployeeForm from './components/AddEmployeeForm';
import { AddEmployeeFormFields } from './types';
import FoundEmployee from './FoundEmployee';

export default function AddEmployeePage() {
  const { t, i18n } = useTranslation('pages');
  const dispatch = useDispatch();
  const foundEmployee = useSelector(selectFoundEmployee);
  const foundEmployeeRef = useRef(foundEmployee);
  foundEmployeeRef.current = foundEmployee;
  const isFirstRenderRef = useRef(true);
  const isLookingUp = useSelector(selectEmployeeLookupIsLoading);
  const errorBannerText = useSelector(selectEmployeeLookupErrorBannerText);
  const isRemoveLoading = useSelector(selectRemoveDelegationIsLoading);
  const runtimeInstancesCount = useSelector(selectDelegationRuntimeInstancesCount);
  const navigate = useNavigate();

  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);

  const handleOpenRemoveModal = useCallback(() => {
    setIsRemoveModalOpen(true);
    if (foundEmployee?.id) {
      dispatch(getDelegationRuntimeInstancesCountRequest({ delegationId: foundEmployee.id }));
    }
  }, [dispatch, foundEmployee]);

  const handleCloseRemoveModal = useCallback(() => {
    setIsRemoveModalOpen(false);
    dispatch(getDelegationRuntimeInstancesCountClean());
  }, [dispatch]);

  const handleConfirmRemove = useCallback(() => {
    if (!foundEmployee?.id) return;
    dispatch(removeDelegationRequest({ delegationId: foundEmployee.id, version: foundEmployee.version ?? 0 }));
    dispatch(getDelegationRuntimeInstancesCountClean());
    setIsRemoveModalOpen(false);
  }, [dispatch, foundEmployee]);

  const {
    control,
    handleSubmit,
    trigger,
    reset,
    formState: { isSubmitting },
  } = useForm<AddEmployeeFormFields>({ mode: 'onChange' });

  const handleSearch = handleSubmit((data) => {
    dispatch(employeeLookupRequest({
      pin: data.personalId.toUpperCase(),
      documentNumber: data.idCardNumber.toUpperCase(),
    }));
  });

  const handleBackButton = () => {
    dispatch(employeeLookupClean());
  };

  const handleAddSetAccess = useCallback(() => {
    if (!foundEmployee) return;

    if (!foundEmployee.id) {
      dispatch(createDelegationRequest({
        pin: foundEmployee.employeePin,
        documentNumber: foundEmployee.documentNumber,
      }));
      return;
    }
    navigate(ROUTES.DELEGATIONS_SET_ACCESS.replace(':delegationId', foundEmployee.id));
  }, [dispatch, foundEmployee, navigate]);

  const handleAppLog = useCallback(() => {
    if (!foundEmployee || !foundEmployee.id) return;
    navigate(ROUTES.DELEGATIONS_APPLICATION_LOG.replace(':delegationId', foundEmployee.id));
  }, [foundEmployee, navigate]);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (!foundEmployeeRef.current) return;
    dispatch(employeeLookupRequest({
      pin: foundEmployeeRef.current.employeePin,
      documentNumber: foundEmployeeRef.current.documentNumber,
    }));
  }, [i18n.language, dispatch]);

  useEffect(() => () => {
    dispatch(employeeLookupClean());
    dispatch(createDelegationClean());
    dispatch(removeDelegationClean());
    reset();
  }, [dispatch, reset]);

  return (
    <StandardLayout
      title={t('delegations.addEmployee.title')}
      description={!foundEmployee ? t('delegations.addEmployee.subtitle') : undefined}
      errorBannerText={errorBannerText ? t(errorBannerText) : undefined}
      backLink={{ title: t('delegations.toDelegations'), path: ROUTES.DELEGATIONS, RouterNavLink }}
    >
      {!foundEmployee && (
        <AddEmployeeForm
          handleSearch={handleSearch}
          isSubmitting={isSubmitting}
          control={control}
          isLookingUp={isLookingUp}
          trigger={trigger}
        />
      )}
      {foundEmployee && (
        <FoundEmployee
          foundEmployee={foundEmployee}
          handleBackButton={handleBackButton}
          handleSetAccessButton={handleAddSetAccess}
          handleRemoveEmployee={foundEmployee.id ? handleOpenRemoveModal : undefined}
          handleAppLog={handleAppLog}
        />
      )}
      <RemoveEmployeeModal
        isOpen={isRemoveModalOpen}
        onClose={handleCloseRemoveModal}
        onConfirm={handleConfirmRemove}
        onAppLog={handleAppLog}
        servicesCount={runtimeInstancesCount ?? 0}
        isLoading={isRemoveLoading}
      />
    </StandardLayout>
  );
}
