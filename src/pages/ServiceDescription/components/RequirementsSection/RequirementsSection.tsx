import React, { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
} from '@material-ui/core';
import { CaretDownIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import clsx from 'clsx';
import { DigitalServiceDetails } from 'api/cms';
import Markdown from 'components/Markdown';

import { useStyles } from './RequirementsSection.styles';

export interface RequirementsSectionProps {
  requirements: NonNullable<DigitalServiceDetails['requirements']>;
  className?: string;
}

export default function RequirementsSection({
  requirements,
  className,
}: Readonly<RequirementsSectionProps>) {
  const classes = useStyles();
  const [openGroupIds, setOpenGroupIds] = useState<number[]>([]);

  const toggleGroup = (groupId: number, isOpen: boolean) => {
    setOpenGroupIds((prev) => (isOpen ? [...prev, groupId] : prev.filter((id) => id !== groupId)));
  };

  return (
    <Box className={clsx(classes.container, className)}>
      <Typography variant="h2">{requirements.title}</Typography>

      <Box className={classes.groups}>
        {requirements.groups.map((group) => {
          const isOpen = openGroupIds.includes(group.id);
          return (
            <Accordion
              key={group.id}
              square
              elevation={0}
              expanded={isOpen}
              onChange={(_, expanded) => toggleGroup(group.id, expanded)}
              className={classes.accordion}
            >
              <AccordionSummary
                expandIcon={<CaretDownIcon size={24} />}
                classes={{
                  root: classes.accordionSummary,
                  content: classes.accordionSummaryContent,
                  expandIcon: classes.accordionSummaryExpandIcon,
                }}
              >
                <Typography
                  variant={isOpen ? 'h4' : 'accentBig'}
                  className={clsx({ [classes.groupTitleOpen]: isOpen })}
                >
                  {group.title}
                </Typography>
              </AccordionSummary>
              <AccordionDetails classes={{ root: classes.accordionDetails }}>
                <Box>
                  <Markdown textVariant="textBig" textColor="primary">{group.content}</Markdown>
                </Box>
              </AccordionDetails>
            </Accordion>
          );
        })}
      </Box>
    </Box>
  );
}
