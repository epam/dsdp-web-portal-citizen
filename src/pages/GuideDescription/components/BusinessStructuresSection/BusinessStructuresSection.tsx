import React, { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  makeStyles,
} from '@material-ui/core';
import { CaretDownIcon } from '@phosphor-icons/react';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import Markdown from 'components/Markdown';
import { GuideBusinessStructures } from 'api/cms';
import styles from './BusinessStructuresSection.styles';

interface BusinessStructuresSectionProps {
  section: GuideBusinessStructures;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'BusinessStructuresSection' });

const BusinessStructuresSection: React.FC<BusinessStructuresSectionProps> = ({
  section, className,
}) => {
  const classes = useStyles();
  const [expanded, setExpanded] = useState<number>(section.items[0]?.id ?? -1);

  const handleChange = (id: number) => (_: React.ChangeEvent<object>, isExpanded: boolean) => {
    setExpanded(isExpanded ? id : -1);
  };

  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h3Landing" data-xpath="section-heading">{section.title}</Typography>
      <Box className={classes.accordionList}>
        {section.items.map((item) => (
          <Box key={item.id} className={classes.accordionWrapper}>
            <Accordion
              elevation={0}
              expanded={expanded === item.id}
              onChange={handleChange(item.id)}
              className={classes.accordion}
              TransitionProps={{ unmountOnExit: true }}
            >
              <AccordionSummary expandIcon={<CaretDownIcon size={24} />}>
                <Typography variant="accentBig">{item.title}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box>
                  <Markdown>{item.content}</Markdown>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default BusinessStructuresSection;
