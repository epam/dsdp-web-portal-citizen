import React, { useMemo } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { ArticleNyTimesIcon, PlayIcon } from '@phosphor-icons/react';
import type { FeaturedGuide } from 'api/cms';
import CmsImage from 'components/CmsImage';
import Typography from '#web-components/components/Typography';
import TagsContainer from 'components/TagsContainer';
import styles from './FeaturedGuideCard.styles';

export interface FeaturedGuideCardProps {
  guide: FeaturedGuide;
  onClick: () => void;
}

const useStyles = makeStyles(styles, { name: 'FeaturedGuideCard' });

export default function FeaturedGuideCard({ guide, onClick }: Readonly<FeaturedGuideCardProps>) {
  const classes = useStyles();
  const { t } = useTranslation('components');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      onClick();
    }
  };

  const iconBadgeNode = guide.videoUrl
    ? <PlayIcon size={24} weight="bold" />
    : <ArticleNyTimesIcon size={24} weight="bold" />;

  const timeLabel = useMemo(() => {
    if (guide.videoUrl) {
      const label = guide.duration ? t('guidesList.videoDuration', { value: guide.duration }) : null;
      return label;
    }

    if (guide.timeToRead <= 0) {
      return null;
    }

    return t('guidesList.readTime', { count: guide.timeToRead });
  }, [guide.videoUrl, guide.duration, guide.timeToRead, t]);

  return (
    <Box
      className={classes.root}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      data-disable-in-preview
    >
      {guide.picture && (
        <Box className={classes.imageWrapper}>
          <CmsImage
            media={guide.picture}
            format="large"
            fallbackAlt={guide.title}
            className={classes.image}
          />
        </Box>
      )}

      <Box className={classes.content}>
        <Box className={classes.top}>
          <Box className={classes.iconBadge}>
            {iconBadgeNode}
          </Box>

          <Box className={classes.textSection}>
            {timeLabel && (
              <Typography variant="textRegular" className={classes.timeToRead}>
                {timeLabel}
              </Typography>
            )}
            <Typography variant="accentBig" className={classes.title}>
              {guide.title}
            </Typography>
            {guide.description && (
              <Typography variant="textRegular" className={classes.description}>
                {guide.description}
              </Typography>
            )}
          </Box>
        </Box>

        {guide.categories?.length > 0 && (
          <TagsContainer
            categories={guide.categories}
            className={classes.tags}
          />
        )}
      </Box>
    </Box>
  );
}
