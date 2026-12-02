import StandardLayout from 'components/Layouts/Standard';
import { useTranslation } from 'react-i18next';
import React, { useCallback, useEffect, useState } from 'react';
import { Button, ButtonVariants, Typography } from '#web-components/index';
import { Box, makeStyles } from '@material-ui/core';
import { useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from 'constants/routes';
import { useDispatch, useSelector } from 'react-redux';
import { ErrorInfo } from '#shared/types/common';
import emptyStateImage from 'assets/emptyStateDelegations.svg';
import Pagination from 'components/Pagination';
import {
  getDelegationsRequest,
  getDelegationsClean,
  removeDelegationRequest,
  selectDelegations,
  selectDelegationsPagination,
  selectGetDelegationsIsLoading,
  selectGetDelegationsError,
  selectRemoveDelegationIsLoading,
  getDelegationRuntimeInstancesCountRequest,
  getDelegationRuntimeInstancesCountClean,
  selectDelegationRuntimeInstancesCount,
} from 'store/delegations';
import EmployeeCard from 'components/Delegations/components/EmployeeCard';
import RemoveEmployeeModal from 'components/Delegations/components/RemoveEmployeeModal';
import styles from './DelegationsPage.styles';

const DEFAULT_PAGE_SIZE = 10;

const useStyles = makeStyles(styles, { name: 'DelegationsPage' });

const DelegationsPage = () => {
  const classes = useStyles();
  const { t, i18n } = useTranslation('pages');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;

  const delegations = useSelector(selectDelegations);
  const pagination = useSelector(selectDelegationsPagination);
  const isLoading = useSelector(selectGetDelegationsIsLoading);
  const delegationsError = useSelector(selectGetDelegationsError);
  const isRemoveLoading = useSelector(selectRemoveDelegationIsLoading);
  const runtimeInstancesCount = useSelector(selectDelegationRuntimeInstancesCount);

  const [removeModalDelegationId, setRemoveModalDelegationId] = useState<string | null>(null);

  const handleOpenRemoveModal = useCallback((delegationId: string) => {
    setRemoveModalDelegationId(delegationId);
    dispatch(getDelegationRuntimeInstancesCountRequest({ delegationId }));
  }, [dispatch]);

  const handleCloseRemoveModal = useCallback(() => {
    setRemoveModalDelegationId(null);
    dispatch(getDelegationRuntimeInstancesCountClean());
  }, [dispatch]);

  const handleAppLog = useCallback(() => {
    if (!removeModalDelegationId) return;
    setRemoveModalDelegationId(null);
    navigate(ROUTES.DELEGATIONS_APPLICATION_LOG.replace(':delegationId', removeModalDelegationId));
  }, [removeModalDelegationId, navigate]);

  const handleConfirmRemove = useCallback(() => {
    if (!removeModalDelegationId) return;
    const version = delegations?.find((d) => d.id === removeModalDelegationId)?.version ?? 0;
    dispatch(removeDelegationRequest({ delegationId: removeModalDelegationId, version }));
    dispatch(getDelegationRuntimeInstancesCountClean());
    setRemoveModalDelegationId(null);
  }, [dispatch, removeModalDelegationId, delegations]);

  useEffect(() => {
    dispatch(getDelegationsRequest({ page: page - 1, size: DEFAULT_PAGE_SIZE }));

    return () => {
      dispatch(getDelegationsClean());
    };
  }, [dispatch, page, i18n.language]);

  const handleAddEmployee = () => {
    navigate(ROUTES.DELEGATIONS_ADD_EMPLOYEE, { replace: true });
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams({ page: String(newPage) });
  };

  return (
    <StandardLayout
      title={t('delegations.title')}
      isLoading={isLoading}
      description={t('delegations.description')}
      error={delegationsError as ErrorInfo | undefined}
    >
      {(!isLoading && (!delegations || !delegations?.length)) && (
        <>
          <img src={emptyStateImage} className={classes.emptyStateImg} alt="" />
          <Typography variant="textRegular">{t('delegations.list.emptyPlaceholder')}</Typography>
        </>
      )}
      <Button
        className={classes.addEmployeeBtn}
        onClick={handleAddEmployee}
        type="button"
        variant={ButtonVariants.secondary}
      >
        {t('delegations.list.addEmployee')}
      </Button>
      {!!delegations && !!delegations?.length && (
        <Box className={classes.list}>
          {delegations.map((delegation) => (
            <EmployeeCard
              key={delegation.id}
              readonly={false}
              data={delegation}
              handleSetAccessButtonClick={() => navigate(
                ROUTES.DELEGATIONS_SET_ACCESS.replace(':delegationId', delegation.id),
              )}
              removeEmployee={() => handleOpenRemoveModal(delegation.id)}
              handleAppLog={() => navigate(
                ROUTES.DELEGATIONS_APPLICATION_LOG.replace(':delegationId', delegation.id),
              )}
            />
          ))}
          {pagination && (
            <Pagination
              page={page}
              pageCount={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </Box>
      )}
      <RemoveEmployeeModal
        isOpen={!!removeModalDelegationId}
        onClose={handleCloseRemoveModal}
        onConfirm={handleConfirmRemove}
        onAppLog={handleAppLog}
        servicesCount={runtimeInstancesCount ?? 0}
        isLoading={isRemoveLoading}
      />
    </StandardLayout>
  );
};

export default DelegationsPage;
