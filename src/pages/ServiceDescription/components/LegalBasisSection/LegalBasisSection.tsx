import React, { useState } from 'react';
import { Box, Collapse } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { DigitalServiceDetails } from 'api/cms';
import Markdown from 'components/Markdown';
import SeeMoreToggleButton from '../SeeMoreToggleButton/SeeMoreToggleButton';

import { useStyles } from './LegalBasisSection.styles';

export interface LegalBasisSectionProps {
  legalBasis: NonNullable<DigitalServiceDetails['legalBasis']>;
  className?: string;
}

export default function LegalBasisSection({
  legalBasis,
  className,
}: Readonly<LegalBasisSectionProps>) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const toggleLabel = t('servicePage.legalBasisToggleLabel');

  return (
    <Box className={clsx(classes.container, className)}>
      <Box className={classes.header}>
        <Typography variant="h2">{legalBasis.title}</Typography>
        <Typography variant="textRegular">{legalBasis.summary}</Typography>
        {legalBasis.keyProvisions && (
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Typography variant="textRegular">{t('servicePage.keyProvisionsLabel')}</Typography>
            <Markdown textColor="primary">{legalBasis.keyProvisions}</Markdown>
          </Collapse>
        )}
      </Box>
      {legalBasis.keyProvisions && (
        <SeeMoreToggleButton
          variant="link"
          expanded={expanded}
          expandedLabel={toggleLabel}
          collapsedLabel={toggleLabel}
          onClick={() => setExpanded((prev) => !prev)}
        />
      )}
    </Box>
  );
}
