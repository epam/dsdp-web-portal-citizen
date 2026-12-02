import React, { useRef } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { FeaturedArticle } from 'api/cms';
import CmsImage from 'components/CmsImage';
import Typography from '#web-components/components/Typography';
import { formatLocalizedDate } from '#web-components/utils';
import TagsContainer from 'components/TagsContainer';
import { stripMarkdown } from 'utils/markdown';
import styles from './FeaturedArticleCard.styles';

export interface FeaturedArticleCardProps {
  article: FeaturedArticle;
  onClick: () => void;
  alwaysVertical?: boolean;
}

const useStyles = makeStyles(styles, { name: 'FeaturedArticleCard' });

export default function FeaturedArticleCard({ article, onClick, alwaysVertical }: Readonly<FeaturedArticleCardProps>) {
  const classes = useStyles({ alwaysVertical });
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
      className={clsx(classes.root, alwaysVertical && classes.rootAlwaysVertical)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      data-disable-in-preview
    >
      {article.poster && (
        <Box className={clsx(classes.imageWrapper, alwaysVertical && classes.imageWrapperAlwaysVertical)}>
          <CmsImage
            media={article.poster}
            format="medium"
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
          {(article.description || article.content) && (
            <Typography variant="textRegular" className={classes.description}>
              {article.description ?? stripMarkdown(article.content)}
            </Typography>
          )}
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
