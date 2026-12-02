import React from 'react';
import {
  Box,
  makeStyles,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';

import IconButton from '#web-components/components/IconButton';
import Typography from '#web-components/components/Typography';
import { PencilSimpleIcon } from '#web-components/components/Icons';
import FullFiledSwitch from '#web-components/components/FullFiledSwitch/FullFiledSwitch';

import styles from './ChannelItem.styles';

const useStyles = makeStyles(styles, { name: 'ChannelItem' });

interface ChannelItemProps {
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  channel?: string;
  placeholder?: React.ReactNode | string;
  onEdit?: () => void;
  onActivate?: () => void;
  onDeactivate?: () => void;
  text: {
    hint: React.ReactNode | string;
    hintActive: string;
  }
}

export default function ChannelItem({
  channel,
  placeholder,
  isActive,
  onEdit,
  onActivate,
  onDeactivate,
}: Readonly<ChannelItemProps>) {
  const classes = useStyles();
  const { t } = useTranslation('pages', { keyPrefix: 'profile' });

  return (
    <Box className={classes.root}>
      <Box display="flex" className={classes.box}>
        <Typography variant="textSmall">
          { t('settings.stayInformed') }
        </Typography>
        {!channel && (
          <Box mt={2}>
            { placeholder }
          </Box>
        )}

        {channel && (
          <Box className={classes.boxChannel}>
            <div className={classes.contentBlock}>
              <Box className={classes.channel}>
                <Typography
                  variant="accentBig"
                  className={clsx(classes.channelName)}
                >
                  { t('settings.email') }
                </Typography>
                {
                onEdit && (
                  <IconButton
                    onClick={onEdit}
                    className={classes.editButton}
                    component={PencilSimpleIcon}
                  />
                )
              }
              </Box>
              <Box className={classes.channel}>
                <Typography
                  variant="textRegular"
                  className={clsx(classes.channelName)}
                >
                  {channel}
                </Typography>
              </Box>
              <div className={classes.actionsBlock}>
                <FullFiledSwitch value={isActive} onChange={isActive ? onDeactivate : onActivate} />

                <Typography
                  variant="textRegularCompact"
                  className={clsx(classes.notificationLabel)}
                >
                  {t('settings.receiveMessage') }
                  {' '}
                </Typography>
              </div>
            </div>
          </Box>
        )}
      </Box>
    </Box>
  );
}
