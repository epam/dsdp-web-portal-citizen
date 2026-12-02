import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router';
import { ERROR_TYPE } from '#shared/types/common';
import Link from '#web-components/components/Link';
import Typography from '#web-components/components/Typography';
import type { CmsAction } from 'api/cms';
import SocialIcons from './SocialIcons';
import styles from './Footer.styles';
import {
  CmsErrorMode,
  getFooterRequest,
  selectFooterData,
} from '../../store/cmsContent';

const useStyles = makeStyles(styles, { name: 'Footer' });

export interface FooterProps {
  errorMode?: CmsErrorMode;
  // the cabinet layouts place the footer beside the sidebar, so it spans the content column instead of the page grid
  fullWidth?: boolean;
}

function Footer({ errorMode = ERROR_TYPE.CRITICAL, fullWidth = false }: Readonly<FooterProps>) {
  const classes = useStyles();
  const { t, i18n } = useTranslation('components');
  const dispatch = useDispatch();
  const footerData = useSelector(selectFooterData);

  useEffect(() => {
    dispatch(getFooterRequest(errorMode));
  }, [dispatch, errorMode, i18n.language]);

  const navigationGroups = footerData?.navigationGroups ?? [];
  const rawCopyrightText = footerData?.copyrightText ?? t('footer.copyright') ?? '';
  const copyrightText = `${new Date().getFullYear()} ${rawCopyrightText.replace(/^\d{4}\s*/, '')}`;
  const socialLinks = footerData?.socialLinks ?? [];

  const renderLink = (item: CmsAction) => (
    <Link
      key={item.id}
      to={item.link}
      className={classes.link}
      {...(item.isExternal
        ? { target: '_blank', rel: 'noreferrer' }
        : { component: RouterLink })}
    >
      {item.label}
    </Link>
  );

  return (
    <footer className={classes.footer}>
      <div className={clsx(classes.inner, { [classes.innerFullWidth]: fullWidth })}>
        <div className={classes.decor} />
        <div className={classes.divider} />
        <div className={classes.list}>
          {navigationGroups.map((group) => (
            <div key={group.id} className={classes.column}>
              <Typography variant="h4" component="h3" className={classes.columnTitle}>{group.title}</Typography>
              {group.items.map(renderLink)}
            </div>
          ))}
        </div>
        <div className={classes.bottomRow}>
          <div className={classes.info}>
            <Typography variant="textSmall">{copyrightText}</Typography>
          </div>
          <SocialIcons links={socialLinks} />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
