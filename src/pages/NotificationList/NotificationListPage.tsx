import React, { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import StandardLayout from 'components/Layouts/Standard';
import {
  makeStyles,
  TablePagination,
  Theme,
  useMediaQuery,
} from '@material-ui/core';
import { useDispatch, useSelector } from 'react-redux';
import { CheckSquareOffsetIcon } from '@phosphor-icons/react';
import { TablePaginationActionsProps } from '@material-ui/core/TablePagination/TablePaginationActions';

import {
  acknowledgeNotificationRequest,
  getNotificationListRequest,
  selectUserNotifications,
  selectUserNotificationsError,
  selectUserNotificationsIsLoading,
  selectUserNotificationsPaginationParams,
} from 'store/userNotifications';
import { DateTime } from 'luxon';
import CriticalError from 'components/CriticalError';
import { X_PATH } from 'constants/xPath';
import Markdown from 'components/Markdown/Markdown';
import { Notification } from '#shared/types/notification';
import { ERROR_TYPE } from '#shared/types/common';
import { ROWS_PER_PAGE_OPTIONS } from '#web-components/components/Table';
import TablePaginationActions from '#web-components/components/Table/components/TablePaginationActions';
import NotificationItem from '#web-components/components/NotificationItem/NotificationItem';
import CaretDownIcon from '#web-components/components/Icons/CaretDownIcon';
import Button, { ButtonVariants } from '#web-components/components/Button/Button';
import NotificationsEmptyPlaceholder from './components/NotificationsEmptyPlaceholder';
import styles from './NotificationListPage.styles';

const useStyles = makeStyles(styles, { name: 'NotificationListPage' });

export default function NotificationListPage() {
  const { t } = useTranslation('pages');
  const classes = useStyles();
  const dispatch = useDispatch();

  const userNotificationsIsLoading = useSelector(selectUserNotificationsIsLoading);
  const userNotificationsError = useSelector(selectUserNotificationsError);

  const notifications = useSelector(selectUserNotifications);
  const paginationParams = useSelector(selectUserNotificationsPaginationParams);
  const isLessThanTabletL = useMediaQuery((theme: Theme) => theme.breakpoints.down('tabletL'));

  useEffect(() => {
    dispatch(getNotificationListRequest({
      paginationParams: { page: 0, rowsPerPage: ROWS_PER_PAGE_OPTIONS[0] },
      isInitialRequest: true,
    }));
  }, [dispatch]);

  const handleOpenNotification = useCallback((notification: Notification) => {
    if (!notification.isAcknowledged) {
      dispatch(acknowledgeNotificationRequest({ notificationId: notification.id }));
    }
  }, [dispatch]);

  const handleOpenReceipt = useCallback((notification: Notification) => () => {
    if (notification.data?.receiptUrl) {
      window.open(notification.data.receiptUrl, '_blank');
    }
  }, []);

  const formatNotificationDateTime = useCallback(
    (dateTime: string) => {
      if (dateTime) {
        const format = 'dd.MM.yyyy, HH:mm';
        return DateTime.fromISO(dateTime, { zone: 'utc' })
          .toLocal()
          .toFormat(format);
      }
      return '';
    },
    [],
  );

  const renderNotificationActions = (notification: Notification) => (
    notification.data?.receiptUrl && (
      <Button
        variant={ButtonVariants.text}
        startIcon={<CheckSquareOffsetIcon />}
        onClick={handleOpenReceipt(notification)}
        data-xpath="notificationsList.notification.receiptButton"
      >
        {t('notificationsList.notification.receiptButton')}
      </Button>
    )
  );

  const renderNotifications = () => {
    if (userNotificationsError && userNotificationsError.type === ERROR_TYPE.COMPONENT) {
      return (<CriticalError error={userNotificationsError} pageName={t('notificationsList.title')} />);
    }

    if (!notifications.length && !userNotificationsIsLoading) {
      return (
        <NotificationsEmptyPlaceholder />
      );
    }

    const hasPagination = notifications.length > ROWS_PER_PAGE_OPTIONS[0] || paginationParams.page > 0;
    const hasNextPage = notifications.length > ROWS_PER_PAGE_OPTIONS[0];
    const totalCount = paginationParams.page * ROWS_PER_PAGE_OPTIONS[0] + notifications.length;
    const caretIconRenderer = (className: string) => (
      <CaretDownIcon className={className} />
    );
    const handlePageChange = (
      _event: React.MouseEvent<HTMLButtonElement, globalThis.MouseEvent> | null,
      page: number,
    ) => {
      dispatch(getNotificationListRequest({ paginationParams: { page, rowsPerPage: ROWS_PER_PAGE_OPTIONS[0] } }));
    };

    return (
      <div className={classes.notificationsContainer}>
        {notifications.slice(0, ROWS_PER_PAGE_OPTIONS[0]).map((notification) => (
          <NotificationItem
            notification={notification}
            key={notification.id}
            onOpen={handleOpenNotification}
            icon={caretIconRenderer}
            formatDateTime={formatNotificationDateTime}
            iconPosition="left"
            localization={{
              newOne: t('notificationsList.notification.newOne'),
              hide: t('notificationsList.notification.hide'),
              show: t('notificationsList.notification.show'),
            }}
            renderMessage={notification.type === 'markdown'
              ? (msg) => <Markdown>{msg}</Markdown>
              : undefined}
            actions={renderNotificationActions(notification)}
          />
        ))}
        {hasPagination && (
          <TablePagination
            component="div"
            count={totalCount}
            page={paginationParams.page}
            rowsPerPage={ROWS_PER_PAGE_OPTIONS[0]}
            rowsPerPageOptions={[]}
            className={classes.pagination}
            onPageChange={handlePageChange}
            labelDisplayedRows={(params) => (isLessThanTabletL
              ? undefined
              : (t('notificationsList.notification.paginationNoCount', params)))}
            ActionsComponent={(actions: TablePaginationActionsProps) => TablePaginationActions(
              {
                ...actions,
                'data-xpath': {
                  tablePageCountSelect: X_PATH.tablePageCountSelect,
                  tableFirstPage: X_PATH.tableFirstPage,
                  tablePrevPage: X_PATH.tablePrevPage,
                  tableNextPage: X_PATH.tableNextPage,
                  tableLastPage: X_PATH.tableLastPage,
                },
                ariaLabel: {
                  firstPage: t('components:table.aria.firstPage'),
                  prevPage: t('components:table.aria.prevPage'),
                  nextPage: t('components:table.aria.nextPage'),
                  lastPage: t('components:table.aria.lastPage'),
                },
                isTotalKnown: false,
                disableNextPage: !hasNextPage,
              },
            )}
          />
        )}
      </div>
    );
  };

  return (
    <StandardLayout
      title={t('notificationsList.title')}
      description={t('domains:appSections.myNotifications.description')}
      isLoading={userNotificationsIsLoading}
    >
      {renderNotifications()}
    </StandardLayout>
  );
}
