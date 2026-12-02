import React from 'react';
import { Box } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import { UserCheckIcon } from '@phosphor-icons/react';

import { useStyles } from './BigTagsSection.styles';

export interface BigTagsSectionProps {
  title: string | null;
  items: Array<{ id: number; value: string }>;
  className?: string;
}

export default function BigTagsSection({
  title,
  items,
  className,
}: Readonly<BigTagsSectionProps>) {
  const classes = useStyles();

  if (!items.length) {
    return null;
  }

  return (
    <Box className={className}>
      {title && (
        <Typography variant="h4">{title}</Typography>
      )}
      <Box className={classes.grid}>
        {items.map((item) => (
          <Box key={item.id} className={classes.tag}>
            <UserCheckIcon size={20} className={classes.icon} />
            <Typography variant="accentMediumCompact">{item.value}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
