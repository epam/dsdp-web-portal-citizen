import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import { FilterParams, Order } from '#web-components/types/table';
import { ROWS_PER_PAGE_OPTIONS } from '#web-components/components/Table';
import { DelegationHistoryTask, DelegationProcessInstance } from 'api/delegations';

const ACTION_PREFIX = 'delegationAppLog';

export interface DelegationAppLogState {
  processInstances: {
    list: DelegationProcessInstance[];
    filterParams: FilterParams;
  };
  historyTasks: {
    list: DelegationHistoryTask[];
    filterParams: FilterParams;
  };
}

const initialState: DelegationAppLogState = {
  processInstances: {
    list: [],
    filterParams: {
      page: 0,
      rowsPerPage: ROWS_PER_PAGE_OPTIONS[0],
      order: Order.desc,
      orderField: 'startTime',
    },
  },
  historyTasks: {
    list: [],
    filterParams: {
      page: 0,
      rowsPerPage: ROWS_PER_PAGE_OPTIONS[0],
      order: Order.desc,
      orderField: 'startTime',
    },
  },
};

export const getDelegationProcessInstancesRequest = createAction<{
  delegationId: string;
  filterParams: FilterParams;
  isInitialRequest?: boolean;
}>(`${ACTION_PREFIX}/getDelegationProcessInstancesRequest`);

export const getDelegationProcessInstancesError = createAction<ErrorInfo>(
  `${ACTION_PREFIX}/getDelegationProcessInstancesError`,
);

export const getDelegationHistoryTasksRequest = createAction<{
  delegationId: string;
  filterParams: FilterParams;
  isInitialRequest?: boolean;
}>(`${ACTION_PREFIX}/getDelegationHistoryTasksRequest`);

export const getDelegationHistoryTasksError = createAction<ErrorInfo>(
  `${ACTION_PREFIX}/getDelegationHistoryTasksError`,
);

const delegationAppLogSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getDelegationProcessInstancesSuccess(
      state,
      action: PayloadAction<{ list: DelegationProcessInstance[]; filterParams: FilterParams }>,
    ) {
      return {
        ...state,
        processInstances: {
          list: action.payload.list,
          filterParams: action.payload.filterParams,
        },
      };
    },
    getDelegationHistoryTasksSuccess(
      state,
      action: PayloadAction<{ list: DelegationHistoryTask[]; filterParams: FilterParams }>,
    ) {
      return {
        ...state,
        historyTasks: {
          list: action.payload.list,
          filterParams: action.payload.filterParams,
        },
      };
    },
    getDelegationAppLogClean() {
      return initialState;
    },
  },
});

export const {
  getDelegationProcessInstancesSuccess,
  getDelegationHistoryTasksSuccess,
  getDelegationAppLogClean,
} = delegationAppLogSlice.actions;

export default delegationAppLogSlice.reducer;