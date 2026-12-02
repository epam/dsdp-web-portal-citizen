import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import { FormSubmission } from 'types/form';
import { ProcessDefinition, ProcessDefinitionGroupData } from '#shared/types/processDefinition';
import { Form } from '#web-components/components/Form/types';

export interface ProcessDefinitionsState {
  list: Array<ProcessDefinition>;
  groupData: ProcessDefinitionGroupData;
  form: Form | null;
  current: ProcessDefinition | null;
  formData: FormSubmission | null;
}

const initialState: ProcessDefinitionsState = {
  list: [],
  groupData: {
    groups: [],
    ungrouped: [],
  },
  form: null,
  current: null,
  formData: null,
};

const ACTION_PREFIX = 'processDefinitions';

export const getProcessDefinitionsRequest = createAction(`${ACTION_PREFIX}/getProcessDefinitionsRequest`);
export const getProcessDefinitionsError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getProcessDefinitionsError`);

export const getGroupedProcessDefinitionsRequest = createAction(`${ACTION_PREFIX}/getGroupedProcessDefinitionsRequest`);
export const getGroupedProcessDefinitionsError = createAction<ErrorInfo>(
  `${ACTION_PREFIX}/getGroupedProcessDefinitionsError`,
);
export const getProcessDefinitionFormRequest = createAction<string>(`${ACTION_PREFIX}/getProcessDefinitionFormRequest`);
export const getProcessDefinitionFormError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getProcessDefinitionFormError`);
export const getProcessDefinitionRequest = createAction<string>(`${ACTION_PREFIX}/getProcessDefinitionRequest`);
export const getProcessDefinitionError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getProcessDefinitionError`);

const ProcessDefinitionsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getProcessDefinitionsSuccess: (state, action: PayloadAction<ProcessDefinition[]>) => {
      return {
        ...state,
        list: action.payload,
      };
    },
    getGroupedProcessDefinitionsSuccess(state, action: PayloadAction<ProcessDefinitionGroupData>) {
      return {
        ...state,
        groupData: action.payload,
      };
    },
    getProcessDefinitionFormSuccess: (state, action: PayloadAction<Form>) => ({
      ...state,
      form: action.payload,
    }),
    getProcessDefinitionSuccess: (state, action: PayloadAction<ProcessDefinition>) => ({
      ...state,
      current: action.payload,
    }),
    getProcessDefinitionFormClean: (state) => ({
      ...state,
      form: initialState.form,
      current: initialState.current,
      formData: initialState.formData,
    }),
  },
});

export const {
  getProcessDefinitionsSuccess,
  getProcessDefinitionFormSuccess,
  getProcessDefinitionSuccess,
  getProcessDefinitionFormClean,
  getGroupedProcessDefinitionsSuccess,
} = ProcessDefinitionsSlice.actions;
export default ProcessDefinitionsSlice.reducer;
