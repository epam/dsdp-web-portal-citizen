import React, { useState } from 'react';
import { Box, Collapse } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { DigitalServiceDetails } from 'api/cms';
import Markdown from 'components/Markdown';
import SeeMoreToggleButton from '../SeeMoreToggleButton/SeeMoreToggleButton';

import { useStyles } from './ApplicationProcessSection.styles';

export interface ApplicationProcessSectionProps {
  title: string;
  description: string;
  steps: DigitalServiceDetails['applicationProcess']['steps'];
  className?: string;
}

const INITIAL_VISIBLE_STEPS = 3;

export default function ApplicationProcessSection({
  title,
  description,
  steps,
  className,
}: Readonly<ApplicationProcessSectionProps>) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const initialSteps = steps.slice(0, INITIAL_VISIBLE_STEPS);
  const extraSteps = steps.slice(INITIAL_VISIBLE_STEPS);
  const hasMore = steps.length > INITIAL_VISIBLE_STEPS;

  // the gap to the toggle comes from the container, so the last visible row carries no bottom padding
  const renderStep = (item: (typeof steps)[number], index: number, hasConnector: boolean, isLastRow: boolean) => (
    <Box key={item.id} className={classes.stepRow}>
      <Box className={classes.stepLeft}>
        <Box className={classes.stepCircle}>
          <Typography variant="accentBigMedium">{String(index + 1).padStart(2, '0')}</Typography>
        </Box>
        {hasConnector && <Box className={classes.stepConnector} />}
      </Box>
      <Box className={clsx(classes.stepContent, { [classes.stepContentLast]: isLastRow })}>
        <Typography variant="accentBig">{item.title}</Typography>
        {item.details && (
          <Markdown textColor="primary">{item.details}</Markdown>
        )}
      </Box>
    </Box>
  );

  return (
    <Box className={clsx(classes.container, className)}>
      <Typography variant="h2">{title}</Typography>
      {description && (
        <Box className={classes.description}>
          <Markdown textVariant="textBig" textColor="primary">{description}</Markdown>
        </Box>
      )}
      <Box className={classes.stepsGradient}>
        <Box className={classes.stepContainer}>
          {initialSteps.map((item, index) => {
            const isLast = index === initialSteps.length - 1;
            return renderStep(item, index, !isLast || hasMore, isLast && !expanded);
          })}
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            {extraSteps.map((item, index) => {
              const absoluteIndex = INITIAL_VISIBLE_STEPS + index;
              const isLast = index === extraSteps.length - 1;
              return renderStep(item, absoluteIndex, !isLast, isLast);
            })}
          </Collapse>
        </Box>
        {hasMore && (
          <SeeMoreToggleButton
            variant="link"
            expanded={expanded}
            expandedLabel={t('servicePage.seeLessLabel')}
            collapsedLabel={t('servicePage.seeMoreLabel')}
            onClick={() => setExpanded((prev) => !prev)}
          />
        )}
      </Box>
    </Box>
  );
}
