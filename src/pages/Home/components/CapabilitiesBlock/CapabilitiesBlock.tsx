import React from 'react';
import {
  Box, makeStyles, useMediaQuery, useTheme,
} from '@material-ui/core';
import { ArrowRightIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import Carousel from 'components/Carousel';
import { CapabilitiesBlockData, CapabilityCard as CapabilityCardData } from 'api/cms';
import useOpenCmsAction from 'hooks/useOpenCmsAction';
import CapabilityCard, { CAPABILITY_CARD_WIDTH } from '../CapabilityCard';
import useCardCarouselSlide from '../useCardCarouselSlide';
import useCtaButtonSize from '../../useCtaButtonSize';
import styles from './CapabilitiesBlock.styles';

export type CapabilitiesBlockProps = {
  block: CapabilitiesBlockData;
};

const useStyles = makeStyles(styles, { name: 'CapabilitiesBlock' });

export default function CapabilitiesBlock({ block }: Readonly<CapabilitiesBlockProps>) {
  const {
    title, subtitle, closingStatement, cta,
  } = block;
  const cards = block.cards ?? [];
  const classes = useStyles();
  const ctaButtonSize = useCtaButtonSize();
  const theme = useTheme();
  const openCmsAction = useOpenCmsAction();
  // carousel on phones and tablets (down() excludes the key: < 960px)
  const isMobile = useMediaQuery(theme.breakpoints.down('tabletL'));
  const carousel = useCardCarouselSlide(CAPABILITY_CARD_WIDTH);

  const rowGap = theme.spacing2(3);
  const requiredRowWidth = cards.length * CAPABILITY_CARD_WIDTH + (cards.length - 1) * rowGap;
  // until the row is measured, render it unscrolled rather than flashing the carousel
  const cardsFitInRow = !carousel.containerWidth || carousel.containerWidth >= requiredRowWidth;

  const renderCard = (card: CapabilityCardData) => (
    <CapabilityCard key={card.id} card={card} data-xpath={`capability-card-${card.id}`} />
  );

  const handleCtaClick = () => {
    if (cta) openCmsAction(cta);
  };

  return (
    <Box className={classes.section}>
      <Box className={classes.root} display="flex" flexDirection="column">
        <Box className={classes.sectionHeader}>
          <Typography variant="h1" className={classes.sectionTitle}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="textBig" className={classes.sectionDescription}>
              {subtitle}
            </Typography>
          )}
        </Box>

        {isMobile && (
          <div ref={carousel.ref}>
            <Carousel slideAlignment="start" centerSlidePercentage={carousel.centerSlidePercentage}>
              {cards.map(renderCard)}
            </Carousel>
          </div>
        )}
        {!isMobile && (
          <div ref={carousel.ref} className={classes.cardsContainer}>
            {cardsFitInRow ? (
              <Box className={classes.cardsRow}>
                {cards.map(renderCard)}
              </Box>
            ) : (
              <Carousel slideAlignment="start" centerSlidePercentage={carousel.centerSlidePercentage}>
                {cards.map(renderCard)}
              </Carousel>
            )}
          </div>
        )}

        {closingStatement && (
          <Typography variant="textBig" className={classes.closingStatement}>
            {closingStatement}
          </Typography>
        )}

        {cta?.link && cta.label && (
          <Box className={classes.ctaWrapper}>
            <Button
              variant={ButtonVariants.secondary}
              size={ctaButtonSize}
              className={classes.ctaButton}
              endIcon={<ArrowRightIcon size={24} />}
              onClick={handleCtaClick}
            >
              {cta.label}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
