import { combineReducers, Reducer } from 'redux';
import { Notification, reducer as notificationsReducer } from 'reapop';
import CurrentUserReducer, { CurrentUserState } from './currentUser';
import UserTaskReducer, { UserTaskState } from './userTask';

import AsyncActionReducer, { AsyncActionState } from './asyncAction';
import ProcessDefinitionsReducer, { ProcessDefinitionsState } from './processDefinitions';
import ProcessInstancesReducer, { ProcessInstancesState } from './processInstances';
import ProcessInstancesHistoryReducer, { ProcessInstancesHistoryState } from './processInstancesHistory';
import OnboardingProcessReducer, { OnboardingProcessState } from './onboarding';
import SettingsReducer, { SettingsState } from './settings';
import userNotificationsReducer, { UserNotificationsState } from './userNotifications';
import cardsReducer, { CardsState } from './cards';
import formsReducer, { FormsState } from './forms';
import CmsContentReducer, { CmsContentState } from './cmsContent/slice';
import ApplicationsReducer, { ApplicationsState } from './applications/slice';
import contactUsReducer, { ContactUsState } from './contactUs/slice';
import delegationsReducer, { DelegationsState } from './delegations/slice';
import delegationAppLogReducer, { DelegationAppLogState } from './delegationAppLog/slice';
import aiChatReducer, { AiChatState } from './aiChat/slice';

export interface RootState {
  asyncAction: AsyncActionState;
  currentUser: CurrentUserState;
  notifications: Notification[];
  userTask: UserTaskState;
  processDefinitions: ProcessDefinitionsState;
  processInstances: ProcessInstancesState;
  processInstancesHistory: ProcessInstancesHistoryState;
  onboardingProcess: OnboardingProcessState;
  settings: SettingsState;
  userNotifications: UserNotificationsState;
  cards: CardsState;
  forms: FormsState;
  cmsContent: CmsContentState;
  applications: ApplicationsState;
  contactUs: ContactUsState;
  delegations: DelegationsState;
  delegationAppLog: DelegationAppLogState;
  aiChat: AiChatState;
}

export const rootReducer = (): Reducer<RootState> => combineReducers({
  asyncAction: AsyncActionReducer,
  currentUser: CurrentUserReducer,
  notifications: notificationsReducer(),
  processDefinitions: ProcessDefinitionsReducer,
  userTask: UserTaskReducer,
  processInstances: ProcessInstancesReducer,
  processInstancesHistory: ProcessInstancesHistoryReducer,
  onboardingProcess: OnboardingProcessReducer,
  settings: SettingsReducer,
  userNotifications: userNotificationsReducer,
  cards: cardsReducer,
  forms: formsReducer,
  cmsContent: CmsContentReducer,
  applications: ApplicationsReducer,
  contactUs: contactUsReducer,
  delegations: delegationsReducer,
  delegationAppLog: delegationAppLogReducer,
  aiChat: aiChatReducer,
});
