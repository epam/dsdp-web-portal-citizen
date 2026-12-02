import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { ImageSquareIcon } from '@phosphor-icons/react';
import styles from './ImagePlaceholder.styles';

export interface ImagePlaceholderProps {
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'ImagePlaceholder' });

// Shown in place of a card illustration when the CMS entry and the global settings provide none.
export default function ImagePlaceholder({ className }: Readonly<ImagePlaceholderProps>) {
  const classes = useStyles();

  return (
    <Box className={clsx(classes.root, className)} aria-hidden>
      <ImageSquareIcon size="26%" weight="bold" />
    </Box>
  );
}
