import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ButtonVariants, Typography } from '#web-components/index';
import Modal from '#web-components/components/Modal';
import { Box } from '@material-ui/core';
import warningIcon from 'assets/warningIcon.png';
import { useStyles } from './RemoveEmployeeModal.styles';

export type RemoveEmployeeModalProps = Readonly<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  servicesCount: number;
  isLoading?: boolean;
  onAppLog: () => void;
}>;

const RemoveEmployeeModal: FC<RemoveEmployeeModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  servicesCount,
  isLoading,
  onAppLog,
}) => {
  const { t } = useTranslation(['pages', 'actions']);
  const classes = useStyles();

  const servicesInfo = servicesCount > 0
    ? t('delegations.removeEmployee.modal.haveServices', { count: servicesCount })
    : t('delegations.removeEmployee.modal.doesntHaveServices');

  return (
    <Modal
      isOpen={isOpen}
      icon={(
        <Box display="flex" justifyContent="center">
          <img src={warningIcon} width={96} height={96} alt="" />
        </Box>
      )}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={<Typography variant="h1" align="center">{t('delegations.removeEmployee.modal.title')}</Typography>}
      submitText={t('delegations.removeEmployee.modal.remove') as string}
      cancelText={t('actions:cancel') as string}
      onSubmit={onConfirm}
      submitBtnDisabled={isLoading}
      classes={{ dialogActions: classes.dialogActions, dialogTitle: classes.dialogTitle, submitBtn: classes.submitBtn }}
    >
      <Box className={classes.contentWrapper}>
        <Typography variant="textBigCompact" className={classes.subtitle}>
          {t('delegations.removeEmployee.modal.subtitle')}
        </Typography>
        <Box className={classes.additionalInfo}>
          <Typography variant="textSmallCompact">{servicesInfo}</Typography>
          <Button variant={ButtonVariants.link} className={classes.viewLogButton} onClick={onAppLog}>
            <Typography variant="accentSmallCompact">{t('delegations.viewApplicationLog')}</Typography>
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default RemoveEmployeeModal;
