import React from 'react';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@material-ui/core';
import { Link as RouterLink } from 'react-router';
import { ROUTES } from 'constants/routes';
import LogoIcon from 'components/LogoImage';
import NavbarContainer from '#web-components/components/Navbar';
import LogoLink from '#web-components/components/Navbar/components/LogoLink';
import LinkBack from '#web-components/components/LinkBack';
import styles from './NavbarWithNavigation.styles';

const useStyles = makeStyles(styles, { name: 'NavbarWithNavigation' });

interface NavbarWithNavigationProps {
  linkCaption?: string;
  linkTo: string;
  onLinkClick?: (e: React.MouseEvent) => void;
}

function NavbarWithNavigation({ linkTo, linkCaption, onLinkClick }: NavbarWithNavigationProps) {
  const classes = useStyles();
  const { t } = useTranslation('text');
  return (
    <NavbarContainer disableBackground>
      <div className={classes.root}>
        <LinkBack to={linkTo} title={linkCaption} component={RouterLink} onLinkClick={onLinkClick} />
        <LogoLink
          direction="right"
          homePath={ROUTES.PROCESS_INSTANCE_LIST}
          appTitle={t('appTitle')}
          logoIcon={<LogoIcon />}
          navLinkComponent={RouterLink}
        />
      </div>
    </NavbarContainer>
  );
}

export default NavbarWithNavigation;
