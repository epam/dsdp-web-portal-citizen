import React, { useCallback, useState } from 'react';
import { ButtonVariants, IconButton, Typography } from '#web-components/index';
import { useTranslation } from 'react-i18next';
import Button from '#web-components/components/Button';
import MenuItem from '#web-components/components/MenuList/components/MenuItem';
import { DotsThreeVerticalIcon, ListChecksIcon } from '@phosphor-icons/react';
import { Box, Menu } from '@material-ui/core';
import { useStyles } from './AddSetButton.styles';

type AddSetButtonProps = {
  handleSetAccess: () => void;
  isDelegation: boolean;
  placement: 'footer' | 'header';
  removeEmployee?: () => void;
  handleAppLog?: () => void;
};

export default function AddSetButton({
  handleSetAccess, placement, isDelegation, removeEmployee, handleAppLog,
}: AddSetButtonProps) {
  const classes = useStyles();
  const { t } = useTranslation('pages');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const handleOpenMenu = useCallback((e: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(e.currentTarget);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuAnchor(null);
  }, []);

  const handleAppLogClick = useCallback(() => {
    handleCloseMenu();
    handleAppLog?.();
  }, [handleCloseMenu, handleAppLog]);

  const handleRemoveClick = useCallback(() => {
    handleCloseMenu();
    removeEmployee?.();
  }, [handleCloseMenu, removeEmployee]);

  if (isDelegation) {
    return (
      <Box className={classes[`buttons-${placement}`]}>
        <Button
          variant={ButtonVariants.link}
          className={classes.iconButton}
          startIcon={<ListChecksIcon size={24} />}
          onClick={handleSetAccess}
        >
          <Typography variant="h5">{t('delegations.setAccess.button')}</Typography>
        </Button>
        <IconButton onClick={handleOpenMenu}>
          <DotsThreeVerticalIcon />
        </IconButton>
        <Menu
          anchorEl={menuAnchor}
          open={!!menuAnchor}
          onClose={handleCloseMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          getContentAnchorEl={null}
          className={classes.menu}
        >
          {!!handleAppLog && (
          <MenuItem onClick={handleAppLogClick}>
            {t('delegations.viewApplicationLog')}
          </MenuItem>
          )}
          <MenuItem className={classes.destructiveMenuItem} onClick={handleRemoveClick}>
            {t('delegations.removeEmployee.button')}
          </MenuItem>
        </Menu>
      </Box>
    );
  }

  return (
    <Button
      size="medium"
      className={classes[`button-${placement}`]}
      onClick={handleSetAccess}
      fullWidth={placement === 'footer'}
    >
      <Typography variant="accentRegular">{t('delegations.addSetAccess')}</Typography>
    </Button>
  );
}
