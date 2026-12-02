import React, {
  useCallback, useEffect, useMemo, useState,
} from 'react';
import {
  Box, makeStyles, useMediaQuery, useTheme,
} from '@material-ui/core';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { Article } from 'api/cms';
import Typography from '#web-components/components/Typography';
import Carousel from 'components/Carousel';
import { CAROUSEL_ITEM_PADDING_FACTOR } from 'components/Carousel/Carousel.styles';
import NewsCard from 'components/NewsCard';
import { ROUTES } from 'constants/routes';
import clsx from 'clsx';
import styles from './MoreArticlesSection.styles';

export interface MoreArticlesSectionProps {
  articles: Article[];
}

const useStyles = makeStyles(styles, { name: 'MoreArticlesSection' });

const CARD_WIDTH_HORIZONTAL = 540; // fixed card width in carousel horizontal mode
const CARD_WIDTH_VERTICAL = 264; // vertical card width (Figma mobile)
const LAYOUT_MAX_WIDTH = 1260; // PublicLayout maxWidth — carousel width ceiling
// If the very last scroll step would only reveal less than this fraction of a card,
// it is treated as a "tiny step" and merged with the adjacent step so users do not
// waste a click revealing a sliver of the last/first card.
const TINY_LAST_STEP_THRESHOLD = 0.25;

export default function MoreArticlesSection({ articles }: Readonly<MoreArticlesSectionProps>) {
  const classes = useStyles();
  const navigate = useNavigate();
  const { t } = useTranslation('components');
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('tabletL'));
  const cardItemPadding = useMemo(
    () => theme.spacing(CAROUSEL_ITEM_PADDING_FACTOR) * 2,
    [theme],
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [carouselWidth, setCarouselWidth] = useState(
    () => (typeof window !== 'undefined' ? Math.min(window.innerWidth, LAYOUT_MAX_WIDTH) : 0),
  );

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }
    const updateWidth = () => setCarouselWidth(Math.min(window.innerWidth, LAYOUT_MAX_WIDTH));
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const cardWidth = isCompact ? CARD_WIDTH_VERTICAL : CARD_WIDTH_HORIZONTAL;
  const slidePercentage = carouselWidth > 0
    ? ((cardWidth + cardItemPadding) / carouselWidth) * 100
    : 100;

  // How many start indices the carousel can scroll to.
  // `exact` is fractional (e.g. 4.1 means 4 full steps + a 10% sliver),
  // `max` is the integer end position the carousel can actually land on.
  const visibleSlidesCount = 100 / slidePercentage;
  const maxScrollIndexExact = Math.max(0, articles.length - visibleSlidesCount);
  const maxScrollIndex = Math.ceil(maxScrollIndexExact);

  // Detect a tiny last step (e.g. 4.1 → fraction 0.1 → only 10% of a card hidden).
  // When present, we collapse it into the previous full step so navigation feels meaningful.
  const lastFullStepIndex = Math.floor(maxScrollIndexExact);
  const lastStepFraction = maxScrollIndexExact - lastFullStepIndex;
  const hasTinyLastStep = lastStepFraction > 0 && lastStepFraction < TINY_LAST_STEP_THRESHOLD;

  const safeSelectedIndex = Math.min(selectedIndex, maxScrollIndex);
  const canGoPrev = safeSelectedIndex > 0;
  const canGoNext = safeSelectedIndex < maxScrollIndex;

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) => {
      const next = prev - 1;

      // Going prev from the end would land on the tiny step; skip past it.
      if (hasTinyLastStep && next === lastFullStepIndex) {
        return Math.max(0, next - 1);
      }

      return next;
    });
  }, [hasTinyLastStep, lastFullStepIndex]);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => {
      const next = prev + 1;

      // Going next would land on the tiny step; jump straight to the end instead.
      if (hasTinyLastStep && next === lastFullStepIndex) {
        return maxScrollIndex;
      }

      return next;
    });
  }, [hasTinyLastStep, lastFullStepIndex, maxScrollIndex]);

  const handleChange = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  const handleCardClick = useCallback((documentId: string) => {
    navigate(ROUTES.ARTICLE_DESCRIPTION.replace(':articleId', documentId));
  }, [navigate]);

  if (!articles.length) {
    return null;
  }

  const navButtonsContent = (
    <>
      <button
        type="button"
        className={classes.navButton}
        onClick={handlePrev}
        disabled={!canGoPrev}
        aria-label={t('moreArticles.prevAriaLabel')}
      >
        <svg className={classes.navIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15 18L9 12L15 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <button
        type="button"
        className={classes.navButton}
        onClick={handleNext}
        disabled={!canGoNext}
        aria-label={t('moreArticles.nextAriaLabel')}
      >
        <svg className={classes.navIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M9 18L15 12L9 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </>
  );

  return (
    <Box className={classes.root}>
      <Box className={classes.header}>
        <Typography variant="h2Landing">
          {t('moreArticles.title')}
        </Typography>
        <Box className={clsx(classes.navButtons, classes.navButtonsAbove)}>
          {navButtonsContent}
        </Box>
      </Box>
      <Carousel
        selectedItem={safeSelectedIndex}
        onChange={handleChange}
        centerSlidePercentage={slidePercentage}
        slideAlignment="start"
      >
        {articles.map((article) => (
          <NewsCard
            key={article.documentId}
            article={article}
            onClick={() => handleCardClick(article.documentId)}
            carouselMode
          />
        ))}
      </Carousel>
      <Box className={clsx(classes.navButtons, classes.navButtonsBelow)}>
        {navButtonsContent}
      </Box>
    </Box>
  );
}
