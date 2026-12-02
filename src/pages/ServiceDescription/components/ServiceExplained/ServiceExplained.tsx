import React from 'react';
import { Box } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { DigitalServiceDetails } from 'api/cms';
import Markdown from 'components/Markdown';

import { useStyles } from './ServiceExplained.styles';

export interface ServiceExplainedProps {
  serviceExplanation: DigitalServiceDetails['serviceExplanation'];
  className?: string;
}

export default function ServiceExplained({ serviceExplanation, className }: Readonly<ServiceExplainedProps>) {
  const classes = useStyles();
  return (
    <Box className={clsx(classes.container, className)}>
      <Typography variant="h2">{serviceExplanation.title}</Typography>
      <Markdown textColor="primary">{serviceExplanation.description}</Markdown>
    </Box>
  );
}
