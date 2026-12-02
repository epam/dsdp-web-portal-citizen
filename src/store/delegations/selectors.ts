import { createSelector } from 'reselect';
import { RootState } from 'store/rootReducer';
import { createAsyncActionErrorSelector, createAsyncActionIsLoadingSelector } from 'store/asyncAction';
import {
  getDelegationsRequest,
  employeeLookupRequest,
  getDelegationRequest,
  getDelegationServicesRequest,
  setDelegationServicesRequest,
  deleteDelegationServicesRequest,
  removeDelegationRequest,
  toggleDelegationServiceRequest,
  updateDelegationServicePeriodRequest,
  getDelegationRuntimeInstancesCountRequest,
} from './slice';

export const selectDelegationsState = (state: RootState) => state.delegations;

export const selectDelegations = createSelector(
  selectDelegationsState,
  (state) => state.delegations,
);

export const selectDelegationsPagination = createSelector(
  selectDelegationsState,
  (state) => state.delegationsPagination,
);

export const selectGetDelegationsIsLoading = createAsyncActionIsLoadingSelector(
  getDelegationsRequest.type,
);

export const selectGetDelegationsError = createAsyncActionErrorSelector(
  getDelegationsRequest.type,
);

export const selectFoundEmployee = createSelector(
  selectDelegationsState,
  (delegations) => delegations.foundEmployee,
);

export const selectCurrentDelegation = createSelector(
  selectDelegationsState,
  (delegations) => delegations.currentDelegation,
);

export const selectEmployeeLookupIsLoading = createAsyncActionIsLoadingSelector(
  employeeLookupRequest.type,
);

export const selectEmployeeLookupErrorBannerText = createSelector(
  selectDelegationsState,
  (delegations) => delegations.errorBannerText,
);

export const selectGetDelegationIsLoading = createAsyncActionIsLoadingSelector(
  getDelegationRequest.type,
);

export const selectGetDelegationError = createAsyncActionErrorSelector(
  getDelegationRequest.type,
);

export const selectDelegationServices = createSelector(
  selectDelegationsState,
  (delegations) => delegations.delegationServices,
);

export const selectGetDelegationServicesIsLoading = createAsyncActionIsLoadingSelector(
  getDelegationServicesRequest.type,
);

export const selectSetDelegationServicesIsLoading = createAsyncActionIsLoadingSelector(
  setDelegationServicesRequest.type,
);

export const selectDeleteDelegationServicesIsLoading = createAsyncActionIsLoadingSelector(
  deleteDelegationServicesRequest.type,
);

export const selectToggleDelegationServiceIsLoading = createAsyncActionIsLoadingSelector(
  toggleDelegationServiceRequest.type,
);

export const selectRemoveDelegationIsLoading = createAsyncActionIsLoadingSelector(
  removeDelegationRequest.type,
);

export const selectToggleServiceLoadingIds = createSelector(
  selectDelegationsState,
  (delegations) => delegations.toggleServiceLoadingIds,
);

export const selectUpdateDelegationServicePeriodIsLoading = createAsyncActionIsLoadingSelector(
  updateDelegationServicePeriodRequest.type,
);

export const selectUpdateServicePeriodSuccess = createSelector(
  selectDelegationsState,
  (state) => state.updateServicePeriodSuccess,
);

export const selectDelegationRuntimeInstancesCount = createSelector(
  selectDelegationsState,
  (state) => state.delegationRuntimeInstancesCount,
);

export const selectGetDelegationRuntimeInstancesCountIsLoading = createAsyncActionIsLoadingSelector(
  getDelegationRuntimeInstancesCountRequest.type,
);
