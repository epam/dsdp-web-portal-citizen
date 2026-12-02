import React from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core';
import { ArrowRightIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import styles from './CardSeeMore.styles';

export interface CardSeeMoreProps {
  caption: string;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'CardSeeMore' });

// The "See more services →" row at the bottom of a card; the card itself is the link.
export default function CardSeeMore({ caption, className }: Readonly<CardSeeMoreProps>) {
  const classes = useStyles();

  return (
    <div className={clsx(classes.root, className)}>
      <Typography variant="linkBig">{caption}</Typography>
      <ArrowRightIcon size={24} />
    </div>
  );
}
