import React from 'react';
import { Box } from '@material-ui/core';
import Typography from '#web-components/components/Typography';

import clsx from 'clsx';
import { useStyles } from './DetailRow.styles';

type ProtocolTypes = 'email' | 'phone' | 'link';

export interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  type?: ProtocolTypes;
  title?: string;
  value: string;
  displayedValue?: string;
  isTruncated?: boolean;
  note?: string | null;
  // plain: light secondary label, dark underlined links (service page sidebar)
  variant?: 'default' | 'plain';
}

const PROTOCOLS: Record<ProtocolTypes, string> = {
  email: 'mailto:',
  phone: 'tel:',
  link: '',
};

export default function DetailRow({
  icon, label, type, value, title, displayedValue, isTruncated = true, note, variant = 'default',
}: Readonly<DetailRowProps>) {
  const classes = useStyles();
  const isPlain = variant === 'plain';
  const valueVariant = isPlain ? 'accentMediumCompact' : 'textRegularCompact';

  return (
    <Box className={classes.container}>
      <Box className={classes.icon}>{icon}</Box>
      <Box className={classes.text}>
        <Typography
          variant={isPlain ? 'textSmall' : 'accentSmallCompact'}
          className={clsx(classes.label, { [classes.labelPlain]: isPlain })}
        >
          {label}
        </Typography>
        <Typography
          variant={valueVariant}
          className={clsx(
            classes.value,
            isTruncated && classes.truncated,
            !!type && classes[type],
            { [classes.valuePlain]: isPlain },
          )}
          {...!!type && {
            component: 'a',
            href: PROTOCOLS[type] + value,
          }}
          {...type === 'link' && { target: '_blank', rel: 'noopener noreferrer', title }}
        >
          {displayedValue || value}
        </Typography>
        {note && (
          <Typography variant={valueVariant} className={classes.value}>
            {note}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
