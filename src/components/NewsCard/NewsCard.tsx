import React, { useRef } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import type { Article } from 'api/cms';
import CmsImage from 'components/CmsImage';
import Typography from '#web-components/components/Typography';
import { formatLocalizedDate } from '#web-components/utils';
import TagsContainer from 'components/TagsContainer';
import styles from './NewsCard.styles';

export interface NewsCardProps {
  article: Article;
  onClick: () => void;
  carouselMode?: boolean;
  tabletCarouselMode?: boolean;
}

const useStyles = makeStyles(styles, { name: 'NewsCard' });

export default function NewsCard({
  article, onClick, carouselMode, tabletCarouselMode,
}: Readonly<NewsCardProps>) {
  const classes = useStyles();
  const { i18n } = useTranslation();
  const tagsRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    if (tagsRef.current?.contains(e.target as Node)) return;
    onClick();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      onClick();
    }
  };

  return (
    <Box
      className={clsx(
        classes.root,
        carouselMode && classes.rootCarousel,
        tabletCarouselMode && classes.rootTabletCarousel,
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      data-disable-in-preview
    >
      {article.poster && (
        <Box
          className={clsx(
            classes.imageWrapper,
            carouselMode && classes.imageWrapperCarousel,
            tabletCarouselMode && classes.imageWrapperTabletCarousel,
          )}
        >
          <CmsImage
            media={article.poster}
            format="small"
            fallbackAlt={article.title}
            className={classes.image}
          />
        </Box>
      )}
      <Box className={classes.content}>
        <Box className={classes.textSection}>
          <Typography variant="textRegular" className={classes.date}>
            {formatLocalizedDate(article.date, i18n.language)}
          </Typography>
          <Typography variant="accentXLBold" className={classes.title}>
            {article.title}
          </Typography>
        </Box>
        {article.categories?.length > 0 && (
          <div ref={tagsRef}>
            <TagsContainer className={classes.tags} categories={article.categories} />
          </div>
        )}
      </Box>
    </Box>
  );
}
