import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import type { AboutUsPhase } from 'api/cms';
import styles from './PhaseItem.styles';

export type PhaseItemProps = {
  phase: AboutUsPhase;
  index: number;
  className?: string;
};

const useStyles = makeStyles(styles, { name: 'PhaseItem' });

export default function PhaseItem({ phase, index, className }: Readonly<PhaseItemProps>) {
  const classes = useStyles();
  const isEven = index % 2 !== 0;
  return (
    <Box className={clsx(classes.root, { [classes.rootLowered]: isEven }, className)}>
      <Box
        className={clsx(classes.stepBadge, {
          [classes.stepBadgeBottom]: !isEven,
          [classes.stepBadgeTop]: isEven,
        })}
      >
        <span className={classes.stepNumber}>
          {String(index + 1).padStart(2, '0')}
        </span>
      </Box>
      {phase.title && (
        <Typography variant="h2" color="primary">
          {phase.title}
        </Typography>
      )}
      {phase.text && (
        <Typography variant="textBig" color="primary">
          {phase.text}
        </Typography>
      )}
    </Box>
  );
}
