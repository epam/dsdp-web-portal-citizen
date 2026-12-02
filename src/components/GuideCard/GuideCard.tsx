import React, { useMemo } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArticleNyTimesIcon, PlayIcon } from '@phosphor-icons/react';
import TagsContainer from 'components/TagsContainer';
import Typography from '#web-components/components/Typography';
import type { CmsCategory } from 'api/cms';
import styles from './GuideCard.styles';

export type GuideCardProps = {
  isVideo?: boolean;
  title: string;
  timeToRead?: number;
  duration?: string | null;
  categories?: CmsCategory[];
  onActionClick?: () => void;
  className?: string;
  'data-xpath'?: string;
  isEven?: boolean;
};

const useStyles = makeStyles(styles, { name: 'GuideCard' });

const GuideCard: React.FC<GuideCardProps> = ({
  isVideo,
  title,
  timeToRead,
  duration,
  categories,
  onActionClick,
  className,
  'data-xpath': dataXpath,
  isEven,
}) => {
  const classes = useStyles({ isEven });
  const { t } = useTranslation('components');

  const timeLabel = useMemo(() => {
    if (isVideo) {
      return duration ? t('guidesList.videoDuration', { value: duration }) : null;
    }

    if (typeof timeToRead !== 'number' || timeToRead <= 0) {
      return null;
    }

    return t('guidesList.readTime', { count: timeToRead });
  }, [isVideo, duration, timeToRead, t]);

  const iconNode = isVideo
    ? <PlayIcon size={24} weight="bold" />
    : <ArticleNyTimesIcon size={24} weight="bold" />;

  return (
    <Box
      className={clsx(classes.root, className)}
      data-xpath={dataXpath}
      onClick={onActionClick}
      data-disable-in-preview
    >
      <Box>
        <Box className={classes.icon}>
          {iconNode}
        </Box>
        {timeLabel && (
          <Typography
            variant="textRegular"
            color="subtle"
            className={classes.timeToRead}
          >
            {timeLabel}
          </Typography>
        )}
        <Box className={classes.title}>
          <Typography variant="h3">{title}</Typography>
        </Box>
      </Box>
      {categories && categories.length > 0 && (
        <TagsContainer
          categories={categories.map((cat, i) => (typeof cat === 'string' ? { id: i, name: cat } : cat))}
          className={classes.categories}
          isFlexDisabled
        />
      )}
    </Box>
  );
};

export default GuideCard;
