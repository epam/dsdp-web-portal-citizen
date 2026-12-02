import React, { useCallback } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Box, makeStyles } from '@material-ui/core';

import Modal from '#web-components/components/Modal';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import useAuthentication from 'hooks/useAuthentication';

import signOutIllustration from 'assets/sign-out-illustration.svg';
import styles from './SignOutModal.styles';

export interface SignOutModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const useStyles = makeStyles(styles, { name: 'SignOutModal' });

export default function SignOutModal({
  isOpen,
  onOpenChange,
}: Readonly<SignOutModalProps>) {
  const { t } = useTranslation('components');
  const classes = useStyles();
  const authentication = useAuthentication();

  const handleSignOut = useCallback(() => {
    authentication.logout();
  }, [authentication]);

  const handleCancel = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <Modal
      isPopUp
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      scroll="body"
      classes={{ paper: classes.paper }}
    >
      <Box className={classes.wrapper}>
        <Box className={classes.content}>
          <Box className={classes.illustrationWrapper}>
            <img
              src={signOutIllustration}
              alt=""
              className={classes.illustration}
            />
          </Box>
          <Typography variant="h2" className={classes.title}>
            {t('signOutModal.title')}
          </Typography>
          <Typography variant="textBig" className={classes.body}>
            <Trans i18nKey="signOutModal.body" ns="components" components={{ strong: <strong /> }} />
          </Typography>
        </Box>
        <Box className={classes.btnGroup}>
          <Button className={classes.primaryButton} onClick={handleSignOut}>
            {t('signOutModal.signOut')}
          </Button>
          <Button className={classes.secondaryButton} variant={ButtonVariants.secondary} onClick={handleCancel}>
            {t('signOutModal.cancel')}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}
