import { createAsyncActionErrorSelector, createAsyncActionIsLoadingSelector } from 'store/asyncAction';
import type { RootState } from 'store/rootReducer';
import { getDelegationProcessInstancesRequest, getDelegationHistoryTasksRequest } from './slice';

export const selectDelegationProcessInstances = (state: RootState) => state.delegationAppLog.processInstances.list;

export const selectDelegationProcessInstancesFilterParams = (
  state: RootState,
) => state.delegationAppLog.processInstances.filterParams;

export const selectDelegationProcessInstancesIsLoading = createAsyncActionIsLoadingSelector(
  getDelegationProcessInstancesRequest.type,
);

export const selectDelegationProcessInstancesError = createAsyncActionErrorSelector(
  getDelegationProcessInstancesRequest.type,
);

export const selectDelegationHistoryTasks = (state: RootState) => state.delegationAppLog.historyTasks.list;

export const selectDelegationHistoryTasksFilterParams = (
  state: RootState,
) => state.delegationAppLog.historyTasks.filterParams;

export const selectDelegationHistoryTasksIsLoading = createAsyncActionIsLoadingSelector(
  getDelegationHistoryTasksRequest.type,
);

export const selectDelegationHistoryTasksError = createAsyncActionErrorSelector(
  getDelegationHistoryTasksRequest.type,
);