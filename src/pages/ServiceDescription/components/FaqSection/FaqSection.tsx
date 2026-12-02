import React from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
} from '@material-ui/core';
import { CaretDownIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import clsx from 'clsx';

import { DigitalServiceDetails } from 'api/cms';
import Markdown from 'components/Markdown';
import { LANDING_TRANSITION_MS, useStyles } from './FaqSection.styles';

export interface FaqSectionProps {
  faq: DigitalServiceDetails['faq'];
  className?: string;
  // home page look: section title like other landing blocks and black separators
  landing?: boolean;
  titleVariant?: 'h1' | 'h2';
}

export default function FaqSection({
  faq, className, landing, titleVariant,
}: Readonly<FaqSectionProps>) {
  const classes = useStyles();

  return (
    <Box className={clsx(classes.container, className)}>
      <Typography variant={titleVariant ?? (landing ? 'h1' : 'h3Landing')}>
        {faq.title}
      </Typography>
      {faq.description && (
        <Box className={clsx(classes.faqDescription, landing && classes.faqDescriptionLanding)}>
          <Typography
            variant="textRegular"
            className={classes.description}
          >
            {faq.description}
          </Typography>
        </Box>
      )}
      {!!(faq?.questions.length) && (
        <Box className={clsx(classes.faqList, landing && classes.faqListLanding)}>
          {faq.questions.map((item) => (
            <Accordion
              key={item.id}
              elevation={0}
              className={clsx(classes.accordion, landing && classes.accordionLanding)}
              TransitionProps={landing ? { timeout: LANDING_TRANSITION_MS } : undefined}
            >
              <AccordionSummary
                expandIcon={landing ? <CaretDownIcon size={24} /> : (
                  <>
                    <PlusIcon size={24} className={classes.iconPlus} />
                    <MinusIcon size={24} className={classes.iconMinus} />
                  </>
                )}
                IconButtonProps={{ disableRipple: true }}
                classes={{
                  root: clsx(classes.accordionSummary, landing && classes.accordionSummaryLanding),
                  content: classes.accordionSummaryContent,
                  expandIcon: clsx(
                    classes.accordionSummaryExpandIcon,
                    landing && classes.accordionSummaryExpandIconLanding,
                  ),
                }}
              >
                <Typography variant="accentBig" className={clsx(landing && classes.questionLanding)}>
                  {item.title}
                </Typography>
              </AccordionSummary>
              <AccordionDetails
                classes={{ root: clsx(classes.accordionDetails, landing && classes.accordionDetailsLanding) }}
              >
                <Box>
                  <Markdown textVariant={landing ? 'textBig' : undefined} textColor={landing ? 'primary' : undefined}>
                    {item.description}
                  </Markdown>
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}
    </Box>
  );
}
