import { ERROR_TYPE } from '#shared/types/common';
import { ROUTES } from './routes';

export const notFoundErrorProps = () => ({
  message: 'errors:notFound.message',
  componentProps: {
    title: '404',
    description: 'errors:notFound.description',
  },
});

export const notFoundPublicErrorProps = () => ({
  type: ERROR_TYPE.CRITICAL,
  httpStatus: 404,
  componentProps: {
    backLink: ROUTES.HOME,
  },
});

export const defaultCriticalErrorProps = () => ({
  type: ERROR_TYPE.CRITICAL,
  isSystemError: true,
  componentProps: {
    description: 'components:errorLayout.reloadPageAndContactAdministrator',
    hasRefreshBtn: true,
    title: 'components:errorLayout.errorTitle',
  },
});

export const defaultNotificationErrorProps = () => ({
  message: 'errors:notification.default.message',
  type: ERROR_TYPE.NOTIFICATION,
  componentProps: {
    title: 'errors:notification.default.title',
  },
});

export const tryAgainNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: 'errors:notification.tryAgain.message',
  componentProps: {
    title: 'errors:notification.default.title',
  },
});

export const paymentFailedNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: 'errors:notification.paymentFailed.message',
  componentProps: {
    title: 'errors:notification.paymentFailed.title',
  },
});

export const conflictNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: 'errors:notification.conflict.message',
});

export const rateLimitNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: 'errors:notification.rateLimit.description',
  componentProps: {
    title: 'errors:notification.rateLimit.title',
  },
});

export const dataLoadNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: 'errors:notification.dataLoad.description',
  componentProps: {
    title: 'errors:notification.dataLoad.title',
  },
});

export const permissionNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: 'errors:notification.permission.message',
});

export const taskSuspendedErrorProps = () => ({
  message: 'pages:task.errors.taskSuspended.message',
  isSystemError: true,
  componentProps: {
    description: 'pages:task.errors.taskSuspended.description',
    backLink: ROUTES.PROCESS_INSTANCE_LIST,
    backLinkTitle: 'pages:task.errors.taskSuspended.backLinkTitle',
  },
});

export const formNotFoundErrorProps = () => ({
  message: 'pages:task.errors.formNotFound.message',
  isSystemError: true,
  componentProps: {
    description: 'pages:task.errors.formNotFound.description',
    backLink: ROUTES.PROCESS_INSTANCE_LIST,
    backLinkTitle: 'pages:task.errors.formNotFound.backLinkTitle',
  },
});

export const forbiddenErrorProps = () => ({
  message: 'errors:forbidden.message',
  isSystemError: true,
  componentProps: {
    title: '403',
    description: 'errors:forbidden.description',
    backLinkTitle: 'errors:forbidden.backToStart',
    backLink: `${ROUTES.LOGOUT}`,
  },
});

export const processDefinitionFormNotFoundErrorProps = () => ({
  message: 'pages:startForm.errors.formNotFound.message',
  isSystemError: true,
  componentProps: {
    description: 'pages:startForm.errors.formNotFound.description',
    backLink: ROUTES.SERVICE_CATALOG,
    backLinkTitle: 'pages:startForm.errors.formNotFound.backLinkTitle',
  },
});

export const processDefinitionNotFoundErrorProps = () => ({
  message: 'pages:startForm.errors.processNotFound.message',
  isSystemError: true,
  componentProps: {
    description: 'pages:startForm.errors.processNotFound.description',
    backLink: ROUTES.SERVICE_CATALOG,
    backLinkTitle: 'pages:startForm.errors.processNotFound.backLinkTitle',
  },
});

export const processDefinitionForbiddenErrorProps = () => ({
  message: 'pages:startForm.errors.processForbidden.message',
  isSystemError: true,
  componentProps: {
    description: 'pages:startForm.errors.processForbidden.description',
    backLink: ROUTES.SERVICE_CATALOG,
    backLinkTitle: 'pages:startForm.errors.processForbidden.backLinkTitle',
  },
});

export const rateLimitCriticalErrorProps = () => ({
  type: ERROR_TYPE.CRITICAL,
  componentProps: {
    description: 'errors:rateLimit.description',
    hasRefreshBtn: true,
    hideNavigation: true,
  },
});

export const rateLimitModifiedNotificationErrorProps = (message?: string) => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: message || 'errors:rateLimit.description',
});

export const captchaNotificationErrorProps = (message?: string) => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: message || 'errors:notification.tryAgain.message',
});
