import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import {
  Delegation, DelegationServiceAvailable,
  DelegationServiceInput, DelegationsParams, EmployeeLookupPayload,
  EmployeeLookupResult, PaginatedResponse,
} from 'api/delegations';

const ACTION_PREFIX = 'delegations';

export interface DelegationsPagination {
  page: number;
  totalPages: number;
  totalElements: number;
}

export interface DelegationsState {
  delegations: Delegation[] | null;
  delegationsPagination: DelegationsPagination | null;
  foundEmployee: EmployeeLookupResult | null;
  currentDelegation: Delegation | null;
  delegationServices: DelegationServiceAvailable[] | null;
  errorBannerText: string | null;
  toggleServiceLoadingIds: string[];
  updateServicePeriodSuccess: boolean;
  delegationRuntimeInstancesCount: number | null;
}

const initialState: DelegationsState = {
  delegations: null,
  delegationsPagination: null,
  foundEmployee: null,
  currentDelegation: null,
  delegationServices: null,
  errorBannerText: null,
  toggleServiceLoadingIds: [],
  updateServicePeriodSuccess: false,
  delegationRuntimeInstancesCount: null,
};

export const getDelegationsRequest = createAction<DelegationsParams>(
  `${ACTION_PREFIX}/getDelegationsRequest`,
);
export const getDelegationsError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/getDelegationsError`,
);
export const getDelegationsClean = createAction(`${ACTION_PREFIX}/getDelegationsClean`);

export const employeeLookupRequest = createAction<EmployeeLookupPayload>(
  `${ACTION_PREFIX}/employeeLookupRequest`,
);
export const employeeLookupError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/employeeLookupError`,
);

export const createDelegationRequest = createAction<EmployeeLookupPayload>(
  `${ACTION_PREFIX}/createDelegationRequest`,
);
export const createDelegationError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/createDelegationError`,
);
export const createDelegationClean = createAction(`${ACTION_PREFIX}/createDelegationClean`);

export const getDelegationRequest = createAction<{ delegationId: string }>(
  `${ACTION_PREFIX}/getDelegationRequest`,
);
export const getDelegationError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/getDelegationError`,
);

export const getDelegationServicesRequest = createAction<{ delegationId: string }>(
  `${ACTION_PREFIX}/getDelegationServicesRequest`,
);
export const getDelegationServicesError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/getDelegationServicesError`,
);

export const getDelegationClean = createAction(`${ACTION_PREFIX}/getDelegationClean`);
export const getDelegationServicesClean = createAction(`${ACTION_PREFIX}/getDelegationServicesClean`);

export const setDelegationServicesRequest = createAction<
{ delegationId: string; services: DelegationServiceInput[]; version: number }
>(
  `${ACTION_PREFIX}/setDelegationServicesRequest`,
);
export const setDelegationServicesError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/setDelegationServicesError`,
);

export const deleteDelegationServicesRequest = createAction<{ delegationId: string; version: number }>(
  `${ACTION_PREFIX}/deleteDelegationServicesRequest`,
);
export const deleteDelegationServicesError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/deleteDelegationServicesError`,
);

export const removeDelegationRequest = createAction<{ delegationId: string; version: number }>(
  `${ACTION_PREFIX}/removeDelegationRequest`,
);
export const removeDelegationError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/removeDelegationError`,
);
export const removeDelegationClean = createAction(`${ACTION_PREFIX}/removeDelegationClean`);

export const getDelegationRuntimeInstancesCountRequest = createAction<{ delegationId: string }>(
  `${ACTION_PREFIX}/getDelegationRuntimeInstancesCountRequest`,
);
export const getDelegationRuntimeInstancesCountError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/getDelegationRuntimeInstancesCountError`,
);

export const toggleDelegationServiceRequest = createAction<{
  delegationId: string;
  serviceId: string;
  enabled: boolean;
  version: number;
}>(`${ACTION_PREFIX}/toggleDelegationServiceRequest`);

export const toggleDelegationServiceSuccess = createAction<{ serviceId: string }>(
  `${ACTION_PREFIX}/toggleDelegationServiceSuccess`,
);

export const toggleDelegationServiceError = createAction<{ serviceId: string; errors: ErrorInfo[] }>(
  `${ACTION_PREFIX}/toggleDelegationServiceError`,
);

export const updateDelegationServicePeriodRequest = createAction<{
  delegationId: string;
  serviceId: string;
  startDate: string | null;
  endDate: string | null;
  version: number;
}>(`${ACTION_PREFIX}/updateDelegationServicePeriodRequest`);

export const updateDelegationServicePeriodError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/updateDelegationServicePeriodError`,
);

const delegationsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getDelegationsSuccess(state, action: PayloadAction<PaginatedResponse<Delegation>>) {
      return {
        ...state,
        delegations: action.payload.content.map((delegation) => ({
          ...delegation,
          services: delegation.services.filter((s) => s.enabled),
        })),
        delegationsPagination: {
          page: action.payload.number,
          totalPages: action.payload.totalPages,
          totalElements: action.payload.totalElements,
        },
      };
    },
    employeeLookupSuccess(state, action: PayloadAction<EmployeeLookupResult>) {
      return {
        ...state,
        errorBannerText: null,
        foundEmployee: action.payload,
      };
    },
    employeeLookupNotFound(state, action: PayloadAction<string>) {
      return {
        ...state,
        errorBannerText: action.payload,
        foundEmployee: null,
      };
    },
    employeeLookupClean(state) {
      return {
        ...state,
        foundEmployee: null,
        currentDelegation: null,
        errorBannerText: null,
      };
    },
    createDelegationSuccess(state, action: PayloadAction<Delegation>) {
      return {
        ...state,
        currentDelegation: action.payload,
      };
    },
    getDelegationSuccess(state, action: PayloadAction<Delegation>) {
      return {
        ...state,
        currentDelegation: action.payload,
      };
    },
    getDelegationServicesSuccess(state, action: PayloadAction<DelegationServiceAvailable[]>) {
      return {
        ...state,
        delegationServices: action.payload,
      };
    },
    setDelegationServicesSuccess(state, action: PayloadAction<Delegation>) {
      return {
        ...state,
        currentDelegation: action.payload,
        delegationServices: state.delegationServices?.map((service) => {
          const updated = action.payload.services.find((s) => s.serviceId === service.serviceId);
          return updated !== undefined
            ? {
              ...service, enabled: updated.enabled, startDate: updated.startDate, endDate: updated.endDate,
            }
            : service;
        }) ?? null,
      };
    },
    deleteDelegationServicesSuccess(state, action: PayloadAction<Delegation>) {
      return {
        ...state,
        currentDelegation: action.payload,
        delegationServices: state.delegationServices?.map((service) => {
          const updated = action.payload.services.find((s) => s.serviceId === service.serviceId);
          return updated !== undefined
            ? {
              ...service, enabled: updated.enabled, startDate: updated.startDate, endDate: updated.endDate,
            }
            : service;
        }) ?? null,
      };
    },
    removeDelegationSuccess(state, action: PayloadAction<string>) {
      return {
        ...state,
        delegations: (state.delegations ?? []).filter((d) => d.id !== action.payload),
      };
    },
    updateDelegationServicePeriodSuccess(
      state,
      action: PayloadAction<{ delegation: Delegation; serviceId: string }>,
    ) {
      const { delegation, serviceId } = action.payload;
      const updated = delegation.services.find((s) => s.serviceId === serviceId);
      return {
        ...state,
        currentDelegation: delegation,
        updateServicePeriodSuccess: true,
        delegationServices: (state.delegationServices ?? []).map((s) => {
          if (s.serviceId !== serviceId || !updated) return s;
          return { ...s, startDate: updated.startDate, endDate: updated.endDate };
        }),
      };
    },
    updateDelegationServicePeriodClean(state) {
      return { ...state, updateServicePeriodSuccess: false };
    },
    getDelegationRuntimeInstancesCountSuccess(state, action: PayloadAction<number>) {
      return { ...state, delegationRuntimeInstancesCount: action.payload };
    },
    getDelegationRuntimeInstancesCountClean(state) {
      return { ...state, delegationRuntimeInstancesCount: null };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getDelegationsClean, (state) => {
      return {
        ...state,
        delegations: null,
        delegationsPagination: null,
      };
    });
    builder.addCase(employeeLookupRequest, (state) => {
      return {
        ...state,
        errorBannerText: null,
        foundEmployee: null,
      };
    });
    builder.addCase(getDelegationClean, (state) => {
      return {
        ...state,
        currentDelegation: null,
      };
    });
    builder.addCase(getDelegationServicesClean, (state) => {
      return {
        ...state,
        delegationServices: null,
      };
    });
    builder.addCase(toggleDelegationServiceRequest, (state, action) => {
      return {
        ...state,
        toggleServiceLoadingIds: [...state.toggleServiceLoadingIds, action.payload.serviceId],
      };
    });
    builder.addCase(toggleDelegationServiceSuccess, (state, action) => {
      return {
        ...state,
        toggleServiceLoadingIds: state.toggleServiceLoadingIds.filter(
          (id) => id !== action.payload.serviceId,
        ),
      };
    });
    builder.addCase(toggleDelegationServiceError, (state, action) => {
      return {
        ...state,
        toggleServiceLoadingIds: state.toggleServiceLoadingIds.filter(
          (id) => id !== action.payload.serviceId,
        ),
      };
    });
  },
});

export const {
  getDelegationsSuccess,
  employeeLookupSuccess,
  employeeLookupNotFound,
  employeeLookupClean,
  createDelegationSuccess,
  getDelegationSuccess,
  getDelegationServicesSuccess,
  setDelegationServicesSuccess,
  deleteDelegationServicesSuccess,
  removeDelegationSuccess,
  updateDelegationServicePeriodSuccess,
  updateDelegationServicePeriodClean,
  getDelegationRuntimeInstancesCountSuccess,
  getDelegationRuntimeInstancesCountClean,
} = delegationsSlice.actions;

export default delegationsSlice.reducer;
