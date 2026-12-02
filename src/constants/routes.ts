import { matchPath } from 'react-router';
import { ProcessInstanceListTabs, TAB_QUERY_PARAM } from './tabs';

export const APP_URL_PREFIX = '';

export const ROUTES = {
  HOME: '/',
  SERVICE_DESCRIPTION: '/services/:serviceId',
  PROCESS_START_FORM: '/process-list/:processDefinitionKey/start-form',
  FORBIDDEN: '/forbidden',
  USER_TASK: '/applications/:applicationId/steps/:stepId',
  PROCESS_INSTANCE_LIST: '/process-instance-list',
  LOGOUT: '/?logout',
  PROFILE: '/profile',
  PROFILE_EDIT: '/profile/edit',
  PROFILE_CONFIRM_CHANNEL: '/profile/:channel/confirm',
  NOTIFICATION_LIST: '/notification-list',
  CARD_LIST: '/card-list',
  DELEGATIONS: '/delegations',
  DELEGATIONS_ADD_EMPLOYEE: '/delegations/add-employee',
  DELEGATIONS_SET_ACCESS: '/delegations/:delegationId/set-access',
  DELEGATIONS_APPLICATION_LOG: '/delegations/:delegationId/application-log',
  CARD: '/card-list/:cardId',
  FORM: '/form-list/:formId',
  ARTICLE_DESCRIPTION: '/articles/:articleId',
  NEWS_LIST: '/articles',
  SERVICE_CATALOG: '/service-catalog',
  SERVICE_GROUP: '/service-catalog/:groupType/:groupId',
  GUIDES_LIST: '/guides',
  GUIDE_DESCRIPTION: '/guides/:guideId',
  MY_DATA: '/my-data',
  TERMS: '/terms',
  CONTACT_US: '/contact-us',
  ABOUT_US: '/about-us',
  SEARCH: '/search',
};

export const PUBLIC_ROUTES = [
  ROUTES.HOME,
  ROUTES.SERVICE_DESCRIPTION,
  ROUTES.NEWS_LIST,
  ROUTES.ARTICLE_DESCRIPTION,
  ROUTES.SERVICE_CATALOG,
  ROUTES.SERVICE_GROUP,
  ROUTES.GUIDES_LIST,
  ROUTES.GUIDE_DESCRIPTION,
  ROUTES.MY_DATA,
  ROUTES.TERMS,
  ROUTES.CONTACT_US,
  ROUTES.SEARCH,
  ROUTES.ABOUT_US,
];

export function isInternalRoute(path: string | undefined): boolean {
  if (!path) return false;
  return Object.values(ROUTES).some((pattern) => matchPath(pattern, path));
}

export const TAB_ROUTES = {
  PROCESS_INSTANCE_LIST_ACTIVE: `${ROUTES.PROCESS_INSTANCE_LIST}?${TAB_QUERY_PARAM}=${ProcessInstanceListTabs.active}`,
  PROCESS_INSTANCE_LIST_ENDED: `${ROUTES.PROCESS_INSTANCE_LIST}?${TAB_QUERY_PARAM}=${ProcessInstanceListTabs.ended}`,
};
