import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { TitleAndDescriptionBlockData } from 'api/cms';
import styles from './TitleBlock.styles';

export type TitleBlockProps = {
  block: TitleAndDescriptionBlockData;
};

const useStyles = makeStyles(styles, { name: 'TitleBlock' });

const TitleBlock: React.FC<TitleBlockProps> = ({ block }) => {
  const { title, description } = block;
  const classes = useStyles();

  // "One Platform. Zero licenses. No vendor lock-in." -> the first sentence is the gradient accent,
  // the second sits next to it on wide screens, everything else goes on its own line
  const [accent, second, ...rest] = title.match(/[^.]+\.?/g)?.map((part) => part.trim()) ?? [title];

  return (
    <Box className={classes.container}>
      <Box className={classes.title}>
        <Box className={classes.line}>
          <Typography variant="h1Landing" component="span" className={clsx(classes.accent, classes.titleGradient)}>
            {accent}
          </Typography>
          {second && <Typography variant="h1Landing" component="span">{second}</Typography>}
        </Box>
        {rest.length > 0 && <Typography variant="h1Landing" component="span">{rest.join(' ')}</Typography>}
      </Box>
      <Typography variant="textExtraBig" className={classes.description}>
        {description}
      </Typography>
    </Box>
  );
};

export default TitleBlock;
