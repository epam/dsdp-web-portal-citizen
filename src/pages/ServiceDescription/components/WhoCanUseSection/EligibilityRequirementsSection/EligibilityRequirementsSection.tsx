import React, { useState } from 'react';
import { Box, Collapse } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import { useTranslation } from 'react-i18next';
import { DigitalServiceDetails } from 'api/cms';
import SeeMoreToggleButton from '../../SeeMoreToggleButton/SeeMoreToggleButton';

import CircleCheckBigIcon from './CircleCheckBigIcon';
import { useStyles } from './EligibilityRequirementsSection.styles';

const INITIAL_VISIBLE_COUNT = 6;

export interface EligibilityRequirementsSectionProps {
  eligibilityTitle: string | null;
  eligibilityRequirements: NonNullable<DigitalServiceDetails['whoCanUse']>['eligibilityRequirements'];
}

export default function EligibilityRequirementsSection({
  eligibilityTitle,
  eligibilityRequirements,
}: Readonly<EligibilityRequirementsSectionProps>) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!eligibilityRequirements.length) {
    return null;
  }

  const initialItems = eligibilityRequirements.slice(0, INITIAL_VISIBLE_COUNT);
  const extraItems = eligibilityRequirements.slice(INITIAL_VISIBLE_COUNT);
  const hasMore = eligibilityRequirements.length > INITIAL_VISIBLE_COUNT;

  const renderItem = (item: (typeof eligibilityRequirements)[number]) => (
    <Box key={item.id} className={classes.item}>
      <CircleCheckBigIcon size={20} className={classes.icon} />
      <Typography variant="accentMediumCompact">{item.value}</Typography>
    </Box>
  );

  return (
    <Box>
      {eligibilityTitle && (
        <Typography variant="h4">{eligibilityTitle}</Typography>
      )}
      <Box className={classes.list}>
        {initialItems.map(renderItem)}
        <Collapse
          in={expanded}
          timeout="auto"
          unmountOnExit
          classes={{ wrapperInner: classes.collapseWrapperInner }}
        >
          {extraItems.map(renderItem)}
        </Collapse>
      </Box>
      {hasMore && (
        <SeeMoreToggleButton
          className={classes.seeMoreButton}
          expanded={expanded}
          expandedLabel={t('servicePage.seeLessRequirementsLabel')}
          collapsedLabel={t('servicePage.seeMoreRequirementsLabel')}
          onClick={() => setExpanded((prev) => !prev)}
        />
      )}
    </Box>
  );
}
