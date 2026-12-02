import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { UserIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import { getPublicImageUrl } from 'utils/image';
import { X_PATH } from 'constants/xPath';
import type { AboutUsLeader } from 'api/cms';
import styles from './LeaderCard.styles';

export type LeaderCardProps = {
  leader: AboutUsLeader;
  className?: string;
};

const useStyles = makeStyles(styles, { name: 'LeaderCard' });

function splitName(name: string): [string, string | null] {
  const idx = name.indexOf(' ');
  return idx > -1 ? [name.slice(0, idx), name.slice(idx + 1)] : [name, null];
}

export default function LeaderCard({ leader, className }: Readonly<LeaderCardProps>) {
  const classes = useStyles();
  const [firstName, lastName] = splitName(leader.name ?? '');

  return (
    <Box className={clsx(classes.root, className)}>
      <Box className={classes.photoWrapper}>
        {leader.photo ? (
          <img
            src={getPublicImageUrl(leader.photo.url)}
            alt={leader.photo.alternativeText ?? ''}
            className={classes.photo}
          />
        ) : (
          <Box className={classes.photoPlaceholder} data-xpath={X_PATH.leaderPhotoPlaceholder}>
            <UserIcon weight="light" className={classes.photoPlaceholderIcon} aria-hidden="true" />
          </Box>
        )}
      </Box>
      <Box className={classes.content}>
        {leader.name && (
          <Box className={classes.name}>
            <Typography variant="h2" component="span" className={classes.namePart}>{firstName}</Typography>
            {lastName && <Typography variant="h2" component="span" className={classes.namePart}>{lastName}</Typography>}
          </Box>
        )}
        {leader.role && (
          <Typography variant="h4">
            {leader.role}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
