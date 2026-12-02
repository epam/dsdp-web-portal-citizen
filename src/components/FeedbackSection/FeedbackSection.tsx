import React from 'react';
import { Box } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';

import { useStyles } from './FeedbackSection.styles';

export interface FeedbackSectionProps {
  feedbackSection: {
    id: number;
    title: string;
    email: string;
  };
  className?: string;
  // contact: neutral banner with a dark link (service page)
  variant?: 'default' | 'contact';
}

export default function FeedbackSection({
  feedbackSection, className, variant = 'default',
}: Readonly<FeedbackSectionProps>) {
  const classes = useStyles();
  const isContact = variant === 'contact';

  return (
    <Box className={clsx(classes.container, { [classes.containerContact]: isContact }, className)}>
      <Typography
        variant={isContact ? 'accentMediumCompact' : 'accentBig'}
        className={clsx(classes.title, { [classes.titleContact]: isContact })}
      >
        {feedbackSection.title}
      </Typography>
      <a
        href={`mailto:${feedbackSection.email}`}
        className={clsx(classes.linkWrapper, { [classes.linkWrapperContact]: isContact })}
      >
        <Typography
          variant={isContact ? 'accentMediumCompact' : 'linkMedium'}
          className={clsx(classes.emailLink, { [classes.emailLinkContact]: isContact })}
        >
          {feedbackSection.email}
        </Typography>
      </a>
    </Box>
  );
}
