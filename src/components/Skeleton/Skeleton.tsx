import React from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core';
import styles from './Skeleton.styles';

export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'Skeleton' });

// A decorative placeholder block with a shimmer; the loading state is announced by the container around it.
export default function Skeleton({ width, height, className }: Readonly<SkeletonProps>) {
  const classes = useStyles();

  return <div aria-hidden className={clsx(classes.root, className)} style={{ width, height }} />;
}
