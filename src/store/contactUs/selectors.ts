import { RootState } from 'store/rootReducer';
import { createSelector } from 'reselect';

export const selectContactUsState = (state: RootState) => state.contactUs;

export const selectPageHeading = createSelector(selectContactUsState, (contactUs) => contactUs.pageHeading);
export const selectConsentText = createSelector(selectContactUsState, (contactUs) => contactUs.consentText);
export const selectSubmitFieldErrors = createSelector(selectContactUsState, (contactUs) => contactUs.submitFieldErrors);
