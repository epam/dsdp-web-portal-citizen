import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import type { AboutUsValueCard as AboutUsValueCardType } from 'api/cms';
import Typography from '#web-components/components/Typography';
import styles from './ValueCard.styles';

export type ValueCardProps = {
  card: AboutUsValueCardType;
  className?: string;
};

const useStyles = makeStyles(styles, { name: 'ValueCard' });

export default function ValueCard({ card, className }: Readonly<ValueCardProps>) {
  const classes = useStyles();
  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h2" className={classes.title}>{card.title}</Typography>
      <Typography variant="textBig" color="primary">
        {card.description}
      </Typography>
    </Box>
  );
}
