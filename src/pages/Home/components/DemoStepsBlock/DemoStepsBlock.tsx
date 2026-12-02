import React from 'react';
import {
  Box, makeStyles, useMediaQuery, useTheme,
} from '@material-ui/core';
import { Link as RouterLink } from 'react-router';
import Carousel from 'components/Carousel';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { DemoStep, DemoStepsBlockData } from 'api/cms';
import useOpenCmsAction from 'hooks/useOpenCmsAction';
import Typography from '#web-components/components/Typography';

import DemoStepCard, { DEMO_STEP_CARD_WIDTH } from '../DemoStepCard';
import useCardCarouselSlide from '../useCardCarouselSlide';
import styles from './DemoStepsBlock.styles';

export type DemoStepsBlockProps = {
  block: DemoStepsBlockData;
};

const useStyles = makeStyles(styles, { name: 'DemoStepsBlock' });

export default function DemoStepsBlock({ block }: Readonly<DemoStepsBlockProps>) {
  const { steps } = block;
  const {
    title, description, action,
  } = block.header ?? {};
  const classes = useStyles();
  const theme = useTheme();
  const openCmsAction = useOpenCmsAction();
  // carousel on phones and tablets (down() excludes the key: < 960px)
  const isMobile = useMediaQuery(theme.breakpoints.down('tabletL'));
  const carousel = useCardCarouselSlide(DEMO_STEP_CARD_WIDTH);

  const renderCard = (step: DemoStep, index: number) => {
    const isFirst = index === 0;
    const stepAction = step.action;

    return (
      <DemoStepCard
        key={step.id}
        step={step}
        order={index + 1}
        featured={isFirst}
        buttonLabel={isFirst ? stepAction?.label : undefined}
        buttonAriaLabel={step.title}
        onClick={stepAction?.link ? () => openCmsAction(stepAction) : undefined}
        data-xpath={`demo-step-card-${step.id}`}
      />
    );
  };

  if (!steps?.length) return null;

  const content = steps.map(renderCard);

  return (
    <Box className={classes.section}>
      <Box className={classes.root} display="flex" flexDirection="column">
        <Box className={classes.sectionHeader}>
          {title && (
            <Typography variant="h1" className={classes.sectionTitle}>
              {title}
            </Typography>
          )}
          {description && (
            <Typography variant="textBig" className={classes.sectionDescription}>
              {description}
            </Typography>
          )}
        </Box>
        {isMobile && (
          <div ref={carousel.ref} className={classes.carouselContainer}>
            <Carousel slideAlignment="start" centerSlidePercentage={carousel.centerSlidePercentage}>
              {content}
            </Carousel>
          </div>
        )}
        {!isMobile && (
          <Box className={classes.stepsContainer}>
            {content}
          </Box>
        )}
        {action?.action && action.label && (
          <Box display="flex" justifyContent="flex-start" alignItems="center" className={classes.header}>
            <RouterLink to={action.action} className={classes.exploreLink}>
              <Typography variant="h4" component="span">
                {action.label}
              </Typography>
              <ArrowRightIcon size={24} aria-hidden="true" />
            </RouterLink>
          </Box>
        )}
      </Box>
    </Box>
  );
}
