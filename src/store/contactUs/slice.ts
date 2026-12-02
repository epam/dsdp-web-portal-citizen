import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import { ContactUsPayload } from 'api/contactUs';
import { ContactPageContent } from 'api/cms';

export interface SubmitFieldError {
  field: string;
  messageKey: string;
  message: string;
  messageParameters: Record<string, string> | null;
}

const ACTION_PREFIX = 'contactUs';

export interface ContactUsState {
  submitFieldErrors: SubmitFieldError[] | null;
  pageHeading: string | null;
  consentText: string | null;
}

const initialState: ContactUsState = {
  submitFieldErrors: null,
  pageHeading: null,
  consentText: null,
};

export const submitContactUsRequest = createAction<ContactUsPayload>(
  `${ACTION_PREFIX}/submitContactUsRequest`,
);
export const submitContactUsSuccess = createAction<string | null>(`${ACTION_PREFIX}/submitContactUsSuccess`);
export const submitContactUsError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/submitContactUsError`);

export const getContactUsContentRequest = createAction(`${ACTION_PREFIX}/getContactUsContentRequest`);
export const getContactUsContentError = createAction<ErrorInfo[]>(`${ACTION_PREFIX}/getContactUsContentError`);

const contactUsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getContactUsContentSuccess(state, action: PayloadAction<ContactPageContent>) {
      return {
        ...state,
        pageHeading: action.payload.pageHeading,
        consentText: action.payload.consentText,
      };
    },
    submitContactUsValidationErrors(state, action: PayloadAction<SubmitFieldError[]>) {
      return {
        ...state,
        submitFieldErrors: action.payload,
      };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(submitContactUsRequest, (state) => {
      return {
        ...state,
        submitFieldErrors: null,
      };
    });
  },
});

export const {
  getContactUsContentSuccess,
  submitContactUsValidationErrors,
} = contactUsSlice.actions;

export default contactUsSlice.reducer;
