import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import type { AboutUsScore } from 'api/cms';
import styles from './ScoreItem.styles';

export type ScoreItemProps = {
  score: AboutUsScore;
  className?: string;
};

const useStyles = makeStyles(styles, { name: 'ScoreItem' });

export default function ScoreItem({ score, className }: Readonly<ScoreItemProps>) {
  const classes = useStyles();
  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h2Landing" component="span" className={classes.value}>{score.value}</Typography>
      <Typography variant="h3" color="primary">{score.scoreName}</Typography>
    </Box>
  );
}
