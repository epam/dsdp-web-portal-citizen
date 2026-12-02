import { createSelector } from 'reselect';

import type { RootState } from 'store/rootReducer';
import { formatTaskDataToFormSubmission } from '#shared/utils/formData';
import { createApplicationRequest } from 'store/applications/slice';
import {
  createAsyncActionErrorSelector,
  createAsyncActionIsLoadingSelector,
  createAsyncActionValidationErrorsSelector,
} from '../asyncAction';
import {
  ProcessDefinitionsState,
  getProcessDefinitionRequest,
  getProcessDefinitionFormRequest,
  getGroupedProcessDefinitionsRequest,
} from './slice';

export const selectProcessDefinitionsState = (state: RootState): ProcessDefinitionsState => state.processDefinitions;

export const selectProcessDefinitions = createSelector(
  selectProcessDefinitionsState,
  (processDefinitionsState) => processDefinitionsState.list,
);
export const selectGroupedProcessDefinitions = createSelector(
  selectProcessDefinitionsState,
  (processDefinitionsState) => processDefinitionsState.groupData,
);

export const selectProcessDefinitionsIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getGroupedProcessDefinitionsRequest.type),
  createAsyncActionIsLoadingSelector(createApplicationRequest.type),
  (getProcessLoading, createApplicationLoading) => getProcessLoading || createApplicationLoading,
);
export const selectProcessDefinitionsError = (
  createAsyncActionErrorSelector(getGroupedProcessDefinitionsRequest.type)
);

export const selectProcessDefinitionForm = createSelector(
  selectProcessDefinitionsState,
  (processDefinitionsState) => processDefinitionsState.form,
);

export const selectProcessDefinitionError = (
  createAsyncActionErrorSelector(getProcessDefinitionRequest.type)
);
export const selectProcessDefinitionFormError = (
  createAsyncActionErrorSelector(getProcessDefinitionFormRequest.type)
);

export const selectProcessDefinitionLoading = createSelector(
  createAsyncActionIsLoadingSelector(getProcessDefinitionFormRequest.type),
  createAsyncActionIsLoadingSelector(getProcessDefinitionRequest.type),
  createAsyncActionIsLoadingSelector(createApplicationRequest.type),
  (
    formLoading,
    processDefinitionLoading,
    createApplicationLoading,
  ) => formLoading || processDefinitionLoading || createApplicationLoading,
);

export const selectProcessDefinitionFormValidationErrors = (
  createAsyncActionValidationErrorsSelector(createApplicationRequest.type)
);

export const selectStartFormSubmissionData = createSelector(
  selectProcessDefinitionsState,
  (form) => formatTaskDataToFormSubmission(form.formData?.data),
);
