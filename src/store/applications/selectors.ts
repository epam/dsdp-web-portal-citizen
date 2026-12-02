import { createSelector } from 'reselect';
import { RootState } from 'store/rootReducer';
import { ApplicationStepType } from 'api/serviceManagement';
import {
  createAsyncActionErrorSelector,
  createAsyncActionIsLoadedSelector,
  createAsyncActionIsLoadingSelector,
  createAsyncActionValidationErrorsSelector,
} from 'store/asyncAction';
import {
  ApplicationsState,
  createApplicationRequest,
  getApplicationStepStatusRequest,
  submitApplicationStepRequest,
} from './slice';

export const selectApplicationsState = (state: RootState): ApplicationsState => state.applications;

export const selectCurrentApplication = createSelector(
  selectApplicationsState,
  (applications) => applications.currentApplication,
);

export const selectCurrentStep = createSelector(
  selectApplicationsState,
  (applications) => applications.currentStep,
);

export const selectCurrentStepForm = createSelector(
  selectCurrentStep,
  (currentStep) => {
    if (currentStep?.type === ApplicationStepType.formSubmission
      || currentStep?.type === ApplicationStepType.signatureUpload
      || currentStep?.type === ApplicationStepType.formSignature) {
      return currentStep.form;
    }
    return null;
  },
);

// Memoize the data extraction separately to avoid recreating the wrapper object
const selectCurrentStepData = createSelector(
  selectCurrentStepForm,
  (currentStepForm) => (currentStepForm ? currentStepForm.data : null),
);

export const selectStepSubmissionData = createSelector(
  selectCurrentStepData,
  (data) => (data ? { data } : null),
);

export const selectStepFormEvalContext = createSelector(
  selectCurrentStepForm,
  (currentStepForm) => (currentStepForm ? currentStepForm.evalContext : null),
);
export const selectStepSignatureData = createSelector(
  selectCurrentStep,
  (currentStep) => (
    (currentStep?.type === ApplicationStepType.asanSign || currentStep?.type === ApplicationStepType.simaSign)
      ? currentStep.details
      : null),
);
export const selectStepDataIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getApplicationStepStatusRequest.type),
  createAsyncActionIsLoadingSelector(submitApplicationStepRequest.type),
  (isLoading) => isLoading,
);

export const selectIsSignInProgress = createSelector(
  selectCurrentStep,
  createAsyncActionIsLoadedSelector(getApplicationStepStatusRequest.type),
  (currentStep, isLoaded) => currentStep?.type
  && [ApplicationStepType.asanSign, ApplicationStepType.simaSign]
    .includes(currentStep?.type)
  && isLoaded,
);

export const selectCreateApplicationIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(createApplicationRequest.type),
  (isLoading) => isLoading,
);

export const selectSubmitApplicationStepIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(submitApplicationStepRequest.type),
  (isLoading) => isLoading,
);

export const selectSubmitApplicationStepIsLoaded = (
  createAsyncActionIsLoadedSelector(submitApplicationStepRequest.type)
);

export const selectSubmitApplicationStepValidationErrors = (
  createAsyncActionValidationErrorsSelector(submitApplicationStepRequest.type)
);

export const selectApplicationStepStatusError = (
  createAsyncActionErrorSelector(getApplicationStepStatusRequest.type)
);

export const selectStepIsLoaded = (
  createAsyncActionIsLoadedSelector(getApplicationStepStatusRequest.type)
);
