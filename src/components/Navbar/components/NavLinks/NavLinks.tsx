import React, { ReactElement, useMemo } from 'react';
import { ROUTES } from 'constants/routes';
import { matchPath, NavLink as RouterNavLink, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { makeStyles, Box } from '@material-ui/core';
import { useSelector } from 'react-redux';
import useAuthentication from 'hooks/useAuthentication';
import { X_PATH } from 'constants/xPath';
import NavLink from '#web-components/components/Navbar/components/NavLink';
import {
  ListStarIcon, UserListIcon, EnvelopeSimpleIcon, SealCheckIcon,
} from '@phosphor-icons/react';
import { selectCurrentUserIsDirector } from 'store/currentUser';
import navLinksStyles from './NavLinkCustom.styles';
import styles from './NavLinks.styles';

const useStylesNavLinks = makeStyles(navLinksStyles, { name: 'NavLinkCustom' });
const useStyles = makeStyles(styles, { name: 'HeaderLinks' });

type LinkObj = {
  title: string;
  path: string;
  icon: ReactElement;
  isHidden?: boolean;
};

export default function HeaderLinks() {
  const authentication = useAuthentication();
  const { t } = useTranslation('domains');
  const location = useLocation();
  const navLinkClasses = useStylesNavLinks();
  const classes = useStyles();
  const isCurrentUserDirector = useSelector(selectCurrentUserIsDirector);

  const HEADER_LINKS: LinkObj[] = useMemo(() => (
    [
      {
        title: 'appSections.myServices.title',
        path: ROUTES.PROCESS_INSTANCE_LIST,
        icon: <ListStarIcon size={24} />,
      },
      {
        title: 'appSections.cardList.title',
        path: ROUTES.CARD_LIST,
        icon: <UserListIcon size={24} />,
      },
      {
        title: 'appSections.delegations.title',
        path: ROUTES.DELEGATIONS,
        icon: <SealCheckIcon size={24} />,
        isHidden: !isCurrentUserDirector,
      },
      {
        title: 'appSections.myNotifications.title',
        path: ROUTES.NOTIFICATION_LIST,
        icon: <EnvelopeSimpleIcon size={24} />,
      },
    ]
  ), [isCurrentUserDirector]);

  const renderLinks = useMemo(
    () => HEADER_LINKS.filter((linkObj) => !linkObj.isHidden),
    [HEADER_LINKS],
  );

  if (!(authentication.authenticated)) {
    return null;
  }

  return (
    <div data-xpath={X_PATH.headerLinks}>
      {renderLinks.map((link) => (
        <Box key={link.path} className={classes.link}>
          <NavLink
            customClasses={navLinkClasses}
            name={t(link.title)}
            icon={link.icon}
            component={RouterNavLink}
            to={link.path}
            selected={!!matchPath({ path: link.path, end: false }, location.pathname)}
          />
        </Box>
      ))}
    </div>
  );
}
