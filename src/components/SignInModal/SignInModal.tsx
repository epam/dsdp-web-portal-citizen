import React, { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Box, makeStyles } from '@material-ui/core';

import type { CmsSignInModal } from 'api/cms';
import Modal from '#web-components/components/Modal';
import Typography from '#web-components/components/Typography';
import Markdown from 'components/Markdown';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { X_PATH } from 'constants/xPath';

import styles from './SignInModal.styles';

export interface SignInModalProps {
  isOpen: boolean;
  content: CmsSignInModal;
  onOpenChange: (isOpen: boolean) => void;
  onSignIn: () => void;
}

const useStyles = makeStyles(styles, { name: 'SignInModal' });

// Gateway shown before authentication: new users go on to request access, users who have
// completed onboarding continue to the platform login
export default function SignInModal({
  isOpen,
  content,
  onOpenChange,
  onSignIn,
}: Readonly<SignInModalProps>) {
  const classes = useStyles();
  const navigate = useNavigate();

  const handleRequestAccess = useCallback(() => {
    onOpenChange(false);
    void navigate(content.newUserCta.url);
  }, [content.newUserCta.url, navigate, onOpenChange]);

  const handleSignIn = useCallback(() => {
    onOpenChange(false);
    onSignIn();
  }, [onOpenChange, onSignIn]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      hasCloseBtn
      scroll="body"
      title={(
        <Box className={classes.titleWrapper}>
          <Typography variant="h2" className={classes.title}>{content.title}</Typography>
        </Box>
      )}
      classes={{ paper: classes.paper, closeHeaderBtn: classes.closeButton, dialogTitle: classes.dialogTitle }}
    >
      <Box className={classes.content}>
        <Markdown textVariant="textBig" textColor="primary">{content.intro}</Markdown>
        <Box className={classes.blocks}>
          <Box className={classes.block}>
            <Box className={classes.blockText}>
              <Typography variant="h4">{content.newUserHeading}</Typography>
              <Typography variant="textRegular">{content.newUserDescription}</Typography>
            </Box>
            <Button
              size="large"
              variant={ButtonVariants.secondary}
              onClick={handleRequestAccess}
              data-xpath={X_PATH.signInModalRequestButton}
            >
              {content.newUserCta.label}
            </Button>
          </Box>
          <Box className={classes.block}>
            <Box className={classes.blockText}>
              <Typography variant="h4">{content.existingUserHeading}</Typography>
              <Typography variant="textRegular">{content.existingUserDescription}</Typography>
            </Box>
            <Button
              size="large"
              onClick={handleSignIn}
              data-xpath={X_PATH.signInModalSignInButton}
            >
              {content.existingUserButtonLabel}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
