import React, { useCallback, useState } from 'react';
import { NavLink as RouterNavLink, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@material-ui/core';
import { useSelector } from 'react-redux';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import useAuthentication from 'hooks/useAuthentication';
import { selectCurrentUserAvatar } from 'store/currentUser';
import CaretDownIcon from '#web-components/components/Icons/CaretDownIcon';
import AccountMenu from '#web-components/components/AccountMenu';
import SignOutModal from 'components/SignOutModal/SignOutModal';
import MenuStyles from './Menu.styles';

const useStyles = makeStyles(MenuStyles, { name: 'Menu' });

export default function Menu() {
  const authentication = useAuthentication();
  const navigate = useNavigate();
  const userInfo = authentication.info;
  const { t } = useTranslation('components');
  const classes = useStyles();
  const avatar = useSelector(selectCurrentUserAvatar);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

  const handleSignOutClick = useCallback((): void => {
    setIsSignOutModalOpen(true);
  }, []);

  const handleNavigateTo = useCallback((path: string) => () => {
    navigate(path);
  }, [navigate]);

  const handleBackToPortal = useCallback((): void => {
    navigate(ROUTES.HOME);
  }, [navigate]);

  if (!(authentication.authenticated)) {
    return null;
  }

  const shortName = `${userInfo?.given_name.charAt(0)}. ${userInfo?.family_name}`;

  return (
    <>
      <AccountMenu
        name={userInfo?.name}
        customDropDownIcon={<CaretDownIcon className={classes.activatorIcon} />}
        shortName={shortName}
        profilePath={ROUTES.PROFILE}
        linkComponent={RouterNavLink}
        onLogoutClick={handleSignOutClick}
        onProfileClick={handleNavigateTo(ROUTES.PROFILE)}
        onBackToPortalClick={handleBackToPortal}
        backToPortalPath={ROUTES.HOME}
        profileLabel={t('header.profile')}
        logoutLabel={t('header.logout')}
        backToPortalLabel={t('header.backToPortal')}
        showProfileIcon
        showBackToPortalIcon
        showUserNameInsteadProfileLabel
        showFullNameInDropdown={false}
        classes={{
          menu: classes.menu,
          mobileName: classes.mobileName,
          mb4: classes.mb4,
        }}
        enableAvatar
        avatarSrc={avatar ?? undefined}
        xPath={{
          logout: X_PATH.logout,
          avatar: X_PATH.menuUserAvatar,
          avatarPlaceholder: X_PATH.menuUserAvatarPlaceholder,
        }}
      />
      <SignOutModal isOpen={isSignOutModalOpen} onOpenChange={setIsSignOutModalOpen} />
    </>
  );
}
