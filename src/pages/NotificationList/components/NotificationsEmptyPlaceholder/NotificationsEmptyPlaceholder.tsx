import React from 'react';
import {
  Box,
  Theme,
  makeStyles,
  useMediaQuery,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { NavLink as RouterNavLink } from 'react-router';
import { useSelector } from 'react-redux';

import { ROUTES } from 'constants/routes';
import { selectCurrentUserInfo } from 'store/currentUser';
import ListStarIcon from '#web-components/components/Icons/ListStarIcon';
import UserCircleIcon from '#web-components/components/Icons/UserCircle';
import Typography from '#web-components/components/Typography';
import InlineButton from '#web-components/components/InlineButton';
import { NotificationMessageIcon } from '#web-components/components/Icons';

import styles from './NotificationsEmptyPlaceholder.styles';

const useStyles = makeStyles(styles, { name: 'NotificationsEmptyPlaceholder' });

const emptyPlaceholderLinks = [
  {
    title: 'domains:appSections.myServices.title',
    path: ROUTES.PROCESS_INSTANCE_LIST,
    icon: <ListStarIcon />,
  },
  {
    title: 'components:header.profile',
    path: ROUTES.PROFILE,
    icon: <UserCircleIcon />,
  },
];

export default function NotificationsEmptyPlaceholder() {
  const classes = useStyles();
  const { t } = useTranslation('pages');
  const isLessThanTabletL = useMediaQuery((theme: Theme) => theme.breakpoints.down('tabletL'));

  const currentUser = useSelector(selectCurrentUserInfo);
  const userName = currentUser?.given_name ?? '';

  return (
    <div className={classes.root}>
      <NotificationMessageIcon />
      <Typography variant="textRegular" className={classes.title}>
        {t('notificationsList.emptyPlaceholder.title', { userName })}
      </Typography>
      <Typography className={classes.message} variant="textRegular">
        {t('notificationsList.emptyPlaceholder.message')}
      </Typography>
      <Box mt={isLessThanTabletL ? 6 : 4}>
        {emptyPlaceholderLinks.map(({ title, path, icon }) => (
          <InlineButton
            key={path}
            size="large"
            leftIcon={icon}
            component={RouterNavLink}
            to={path}
            classes={{ link: classes.link }}
          >
            {t(title)}
          </InlineButton>
        ))}
      </Box>
    </div>
  );
}
