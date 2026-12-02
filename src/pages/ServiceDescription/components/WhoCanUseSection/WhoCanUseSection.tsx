import React from 'react';
import { Box } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { DigitalServiceDetails } from 'api/cms';

import BigTagsSection from 'components/BigTagsSection';
import EligibilityRequirementsSection from './EligibilityRequirementsSection';
import { useStyles } from './WhoCanUseSection.styles';

export interface WhoCanUseSectionProps {
  whoCanUse: NonNullable<DigitalServiceDetails['whoCanUse']>;
  className?: string;
}

export default function WhoCanUseSection({ whoCanUse, className }: Readonly<WhoCanUseSectionProps>) {
  const classes = useStyles();

  return (
    <Box className={clsx(classes.container, className)}>
      <Typography variant="h2">{whoCanUse.title}</Typography>
      <Box className={classes.subSections}>
        {whoCanUse.targetAudience.length > 0 && (
          <BigTagsSection
            title={whoCanUse.targetAudienceTitle}
            items={whoCanUse.targetAudience}
          />
        )}
        {whoCanUse.eligibilityRequirements.length > 0 && (
          <EligibilityRequirementsSection
            eligibilityTitle={whoCanUse.eligibilityTitle}
            eligibilityRequirements={whoCanUse.eligibilityRequirements}
          />
        )}
      </Box>
    </Box>
  );
}
