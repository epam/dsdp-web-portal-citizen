import React from 'react';
import { Box } from '@material-ui/core';
import Grid from '#web-components/components/Grid';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { StarFourIcon } from '@phosphor-icons/react';
import IconContainer from '#web-components/components/IconContainer';

import { useStyles } from './StarIconItemsSection.styles';

export interface StarIconItemsSectionProps {
  section: {
    id: number;
    title: string;
    description: string | null;
    items: Array<{ id: number; title: string; description: string }>;
  };
  className?: string;
  // compact: section title as a page subheading, dark text, two columns with fixed gaps (service page)
  variant?: 'default' | 'compact';
}

export default function StarIconItemsSection({
  section, className, variant = 'default',
}: Readonly<StarIconItemsSectionProps>) {
  const classes = useStyles();
  const isCompact = variant === 'compact';
  const textColor = isCompact ? 'primary' : 'secondary';

  if (!section.items.length) {
    return null;
  }

  const items = section.items.map((item) => (
    <Box key={item.id} className={clsx(classes.benefitItem, { [classes.benefitItemCompact]: isCompact })}>
      <IconContainer variant="filled">
        <StarFourIcon size={18} />
      </IconContainer>
      <Box className={clsx(classes.benefitText, { [classes.benefitTextCompact]: isCompact })}>
        <Typography
          variant={isCompact ? 'h4' : 'accentBig'}
          className={clsx({ [classes.benefitTitleCompact]: isCompact })}
        >
          {item.title}
        </Typography>
        {item.description && (
          <Typography color={textColor} variant="textRegular">{item.description}</Typography>
        )}
      </Box>
    </Box>
  ));

  return (
    <Box className={clsx(classes.container, { [classes.containerCompact]: isCompact }, className)}>
      <Box className={clsx({ [classes.headerCompact]: isCompact })}>
        <Typography variant={isCompact ? 'h2' : 'h3Landing'}>{section.title}</Typography>
        {section.description && (
          <Typography
            color={textColor}
            variant={isCompact ? 'textBig' : 'textRegular'}
            className={clsx({ [classes.description]: !isCompact })}
          >
            {section.description}
          </Typography>
        )}
      </Box>
      {isCompact ? (
        <Box className={classes.gridCompact}>{items}</Box>
      ) : (
        <Grid container className={classes.grid}>
          {section.items.map((item, index) => (
            <Grid key={item.id} item xs={12} tabletS={6} className={classes.benefitItemWrapper}>
              {items[index]}
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
