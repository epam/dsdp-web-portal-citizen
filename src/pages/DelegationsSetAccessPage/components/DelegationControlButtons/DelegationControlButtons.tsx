import React, { useRef, useState } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import Button from '#web-components/components/Button';
import { ButtonVariants, IconButton, Popper } from '#web-components/index';
import { ChecksIcon, ListChecksIcon, ProhibitIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import styles from './DelegationControlButtons.styles';

export type DelegationControlButtonsProps = {
  disabled?: boolean;
  isAllowDisabled: boolean;
  isDisallowDisabled: boolean;
  handleAllowAll: () => void;
  handleDisallowAll: () => void;
};

const useStyles = makeStyles(styles, { name: 'DelegationControlButtons' });

export default function DelegationControlButtons({
  disabled, isAllowDisabled, isDisallowDisabled, handleAllowAll, handleDisallowAll,
}: Readonly<DelegationControlButtonsProps>) {
  const { t } = useTranslation('pages');
  const classes = useStyles();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const handleToggle = () => setOpen((prev) => !prev);

  const handleAllowAllClick = () => {
    handleAllowAll();
    setOpen(false);
  };

  const handleDisallowAllClick = () => {
    handleDisallowAll();
    setOpen(false);
  };

  return (
    <>
      <Box className={classes.desktopButtons}>
        <Button
          variant={ButtonVariants.link}
          className={classes.button}
          onClick={handleAllowAll}
          startIcon={<ChecksIcon />}
          disabled={isAllowDisabled || disabled}
        >
          {t('delegations.setAccess.serviceControlPanel.allowAll')}
        </Button>
        <Button
          variant={ButtonVariants.link}
          className={classes.button}
          onClick={handleDisallowAll}
          startIcon={<ProhibitIcon />}
          disabled={isDisallowDisabled || disabled}
        >
          {t('delegations.setAccess.serviceControlPanel.disallowAll')}
        </Button>
      </Box>

      <Box className={classes.mobileButtonWrapper}>
        <IconButton ref={anchorRef} onClick={handleToggle} disabled={disabled}>
          <ListChecksIcon size={24} />
        </IconButton>
        <Popper
          open={open}
          onClose={setOpen}
          anchorEl={anchorRef}
          placement="bottom-end"
        >
          <Box className={classes.popperContent}>
            <Button
              variant={ButtonVariants.link}
              className={classes.button}
              onClick={handleAllowAllClick}
              startIcon={<ChecksIcon />}
              disabled={isAllowDisabled}
            >
              {t('delegations.setAccess.serviceControlPanel.allowAll')}
            </Button>
            <Button
              variant={ButtonVariants.link}
              className={classes.button}
              onClick={handleDisallowAllClick}
              startIcon={<ProhibitIcon />}
              disabled={isDisallowDisabled}
            >
              {t('delegations.setAccess.serviceControlPanel.disallowAll')}
            </Button>
          </Box>
        </Popper>
      </Box>
    </>
  );
}
