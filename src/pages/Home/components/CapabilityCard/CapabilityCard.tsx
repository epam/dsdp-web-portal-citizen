import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { CapabilityCard as CapabilityCardData } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import styles from './CapabilityCard.styles';

export type CapabilityCardProps = {
  card: CapabilityCardData;
  className?: string;
  'data-xpath'?: string;
};

const useStyles = makeStyles(styles, { name: 'CapabilityCard' });

export default function CapabilityCard({
  card,
  className,
  'data-xpath': dataXpath,
}: Readonly<CapabilityCardProps>) {
  const classes = useStyles();

  return (
    <Box className={clsx(classes.root, className)} data-xpath={dataXpath}>
      {card.icon?.url && (
        <img
          src={getPublicImageUrl(card.icon.url)}
          alt={card.icon.alt ?? ''}
          className={classes.icon}
        />
      )}
      <Box className={classes.textBlock}>
        <Typography variant="h2" className={classes.title}>
          {card.title}
        </Typography>
        {card.description && (
          <Typography variant="textBig" className={classes.descriptionText}>
            {card.description}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
