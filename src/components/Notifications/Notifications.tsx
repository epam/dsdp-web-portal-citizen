import React, { useCallback, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import NotificationsSystem, {
  dismissNotification,
  POSITIONS,
  Notification,
} from 'reapop';
import Box from '@material-ui/core/Box';
import { Theme, useMediaQuery, useTheme } from '@material-ui/core';

import { selectNotifications } from 'store/notifications';
import FlashMessage, { ViewType, theme as notificationTheme } from '#web-components/components/FlashMessage';
import Modal from '#web-components/components/Modal';
import Typography from '#web-components/components/Typography';
import ErrorInfoBox from '#web-components/components/ErrorInfoBox';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';

const Notifications: React.FC = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation('errors');
  const [isModalOpen, setModalOpen] = useState<boolean>(false);
  const [currentNotification, setCurrentNotification] = useState<Notification | null>(null);
  const notifications = useSelector(selectNotifications);
  const isLessThanTabletL = useMediaQuery((appTheme: Theme) => appTheme.breakpoints.down('tabletL'));
  const theme = useTheme();
  const preparedNotifications = useMemo(() => notifications.map(
    (n) => ({
      ...n,
      dismissAfter: 8000,
      position: isLessThanTabletL ? POSITIONS.bottomCenter : POSITIONS.topRight,
    }),
  ), [isLessThanTabletL, notifications]);

  const handleNotification = useCallback((id: string) => {
    dispatch(dismissNotification(id));
  }, [dispatch]);

  const handleClose = useCallback((id: string) => () => {
    dispatch(dismissNotification(id));
  }, [dispatch]);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleOpenModal = useCallback((id: string) => () => {
    const notification = notifications.find((n: Notification) => n.id === id);
    setCurrentNotification(notification || null);
    setModalOpen(true);
    handleClose(id)();
  }, [handleClose, notifications]);

  // TODO: Declare this component outside parent component "Notifications" or memoize it
  // eslint-disable-next-line react/no-unstable-nested-components
  function NotificationComponent({ notification }: { notification: Notification }) {
    const customButton = notification.buttons?.[0];
    return (
      <FlashMessage
        status={notification.status}
        title={notification.title}
        message={notification.message}
        onClose={handleClose(notification.id)}
        viewType={ViewType.notification}
        iconsComponent={FlashMessageIcon}
        hasButton={Boolean(customButton) || Boolean(notification.traceId)}
        buttonTitle={customButton ? customButton.name : t('notification.helpButton')}
        buttonHandler={customButton ? customButton.onClick : handleOpenModal(notification.id)}
      />
    );
  }

  return (
    <>
      <NotificationsSystem
        notifications={preparedNotifications}
        dismissNotification={handleNotification}
        theme={notificationTheme(theme, isLessThanTabletL)}
        components={{
          Notification: NotificationComponent,
        }}
      />
      <Modal
        isOpen={isModalOpen}
        cancelText={t('actions:close')}
        onOpenChange={handleCloseModal}
        title={t('notification.errorModal.title')}
        scroll="body"
        fullScreen={isLessThanTabletL}
        hasCloseBtn
      >
        <Box mt={6}>
          <Typography variant="textRegular">{t('notification.errorModal.writeMail')}</Typography>
        </Box>
        <Box mt={1}>
          <ErrorInfoBox>
            <Typography variant="h5">{REGISTRY_ENVIRONMENT_VARIABLES.supportEmail}</Typography>
          </ErrorInfoBox>
        </Box>
        <Box mt={4}>
          <Typography variant="textRegular">{t('notification.errorModal.copyTraceId')}</Typography>
        </Box>
        <Box mt={1}>
          <ErrorInfoBox>
            <Typography variant="textSmall">
              {
                currentNotification?.traceId
                  ? `Trace ID: ${currentNotification?.traceId}`
                  : t('notification.errorModal.emptyTraceId')
              }
            </Typography>
          </ErrorInfoBox>
        </Box>
        <Box mt={4}>
          <Typography variant="textRegular">{t('notification.errorModal.description')}</Typography>
        </Box>
        <Box mt={2}>
          <Typography variant="textRegular">{t('notification.errorModal.thanks')}</Typography>
        </Box>
      </Modal>
    </>
  );
};

export default Notifications;
