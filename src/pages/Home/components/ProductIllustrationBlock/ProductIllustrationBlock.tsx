import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { ProductIllustrationBlockData } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import styles from './ProductIllustrationBlock.styles';

export type ProductIllustrationBlockProps = {
  block: ProductIllustrationBlockData;
};

const useStyles = makeStyles(styles, { name: 'ProductIllustrationBlock' });

export default function ProductIllustrationBlock({ block }: Readonly<ProductIllustrationBlockProps>) {
  const classes = useStyles();

  if (!block.icon?.url) return null;

  return (
    <Box className={classes.section}>
      <img src={getPublicImageUrl(block.icon.url)} alt="" className={classes.image} />
    </Box>
  );
}
