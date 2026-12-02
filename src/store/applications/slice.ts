import { ErrorInfo } from '#shared/types/common';
import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApplicationResponse } from 'api/serviceManagement';
import type { ApplicationStepDetails } from 'api/serviceManagement';

export interface ApplicationsState {
  currentApplication: ApplicationResponse['application'] | null;
  currentStep: ApplicationStepDetails | null;
}

const initialState: ApplicationsState = {
  currentApplication: null,
  currentStep: null,
};

const ACTION_PREFIX = 'applications';
export const createApplicationRequest = createAction<{ serviceId: string; data?: Record<string, unknown> }>(
  `${ACTION_PREFIX}/createApplicationRequest`,
);
export const createApplicationError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/createApplicationError`);

export const submitApplicationStepRequest = createAction<{
  applicationId: string;
  stepId: string;
  data?: Record<string, unknown>;
  signature?: string;
}>(`${ACTION_PREFIX}/submitApplicationStepRequest`);
export const submitApplicationStepError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/submitApplicationStepError`);

export const getApplicationStepStatusRequest = createAction<{
  applicationId: string;
  stepId: string;
}>(
  `${ACTION_PREFIX}/getApplicationStepStatusRequest`,
);
export const getApplicationStepStatusError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/getApplicationStepStatusError`,
);

export const processNextApplicationStepRequest = createAction<{
  applicationId: string;
}>(
  `${ACTION_PREFIX}/processNextApplicationStepRequest`,
);
export const processNextApplicationStepError = createAction<ErrorInfo[]>(
  `${ACTION_PREFIX}/processNextApplicationStepError`,
);

const ApplicationsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    createApplicationSuccess(state, action: PayloadAction<ApplicationResponse['application']>) {
      return {
        ...state,
        currentApplication: action.payload,
      };
    },
    submitApplicationStepSuccess(state, action: PayloadAction<ApplicationResponse['application']>) {
      return {
        ...state,
        currentApplication: action.payload,
      };
    },
    getApplicationStepStatusSuccess(
      state,
      action: PayloadAction<{ step: ApplicationStepDetails, applicationId?: string }>,
    ) {
      return {
        ...state,
        currentStep: action.payload.step,
      };
    },
    getApplicationStepStatusClean(state) {
      return {
        ...state,
        currentStep: null,
      };
    },
  },
});

export const {
  createApplicationSuccess,
  submitApplicationStepSuccess,
  getApplicationStepStatusSuccess,
  getApplicationStepStatusClean,
} = ApplicationsSlice.actions;
export default ApplicationsSlice.reducer;
