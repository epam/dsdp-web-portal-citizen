import React, { useMemo } from 'react';
import { Box } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArticleNyTimesIcon, PlayIcon } from '@phosphor-icons/react';
import { GuideDetails } from 'api/cms';
import CmsImage from 'components/CmsImage';
import TagsContainer from 'components/TagsContainer';
import { formatLocalizedDate } from '#web-components/utils';
import Typography from '#web-components/components/Typography';
import { useStyles } from './GuideHeader.styles';

interface GuideHeaderProps {
  guide: GuideDetails;
  className?: string;
}

function getYoutubeEmbedUrl(url: string): string {
  const watchMatch = /[?&]v=([^&#]+)/.exec(url);
  if (watchMatch) return `https://www.youtube-nocookie.com/embed/${watchMatch[1]}`;
  const shortMatch = /youtu\.be\/([^?&#]+)/.exec(url);
  if (shortMatch) return `https://www.youtube-nocookie.com/embed/${shortMatch[1]}`;
  return url;
}

const GuideHeader: React.FC<GuideHeaderProps> = ({ guide, className }) => {
  const classes = useStyles();
  const { t, i18n } = useTranslation();

  const displayDate = guide.updatedAt || guide.createdAt;
  const formattedDate = useMemo(
    () => formatLocalizedDate(displayDate, i18n.language),
    [displayDate, i18n.language],
  );

  const isVideo = !!guide.videoUrl;

  const iconCircleNode = isVideo
    ? <PlayIcon size={24} weight="bold" color="white" />
    : <ArticleNyTimesIcon size={24} weight="bold" color="white" />;

  return (
    <Box className={clsx(classes.root, className)}>
      <Box className={classes.meta}>
        <Box className={classes.authorBlock}>
          <Box className={classes.iconCircle}>
            {iconCircleNode}
          </Box>

          <Box className={classes.authorText}>
            <Typography variant="accentRegular">
              {t(isVideo
                ? 'pages:guideDescriptionPage.typeVideo'
                : 'pages:guideDescriptionPage.typeArticle')}
            </Typography>

            <Box className={classes.metaLine}>
              {displayDate && (
                <Box className={classes.metaItem}>
                  <Typography variant="textRegular" className={classes.metaLabel}>
                    {t('pages:guideDescriptionPage.updatedAt')}
                  </Typography>
                  <Typography variant="textRegular" className={classes.metaValue}>
                    {formattedDate}
                  </Typography>
                </Box>
              )}

              {isVideo && guide.duration && (
                <Box className={classes.metaItem}>
                  <Typography variant="textRegular" className={classes.metaLabel}>
                    {t('pages:guideDescriptionPage.durationLabel')}
                  </Typography>
                  <Typography variant="textRegular" className={classes.metaValue}>
                    {guide.duration}
                  </Typography>
                </Box>
              )}

              {!isVideo && guide.timeToRead > 0 && (
                <Box className={classes.metaItem}>
                  <Typography variant="textRegular" className={classes.metaLabel}>
                    {t('pages:guideDescriptionPage.readTimeLabel')}
                  </Typography>
                  <Typography variant="textRegular" className={classes.metaValue}>
                    {t('pages:guideDescriptionPage.readTime', { count: guide.timeToRead })}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        {guide.categories.length > 0 && (
          <TagsContainer
            categories={guide.categories}
            className={classes.categories}
          />
        )}
      </Box>

      {isVideo && guide.videoUrl ? (
        <Box className={classes.videoPlayer}>
          <iframe
            src={getYoutubeEmbedUrl(guide.videoUrl)}
            title={guide.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </Box>
      ) : guide.picture && (
        <CmsImage
          media={guide.picture}
          fallbackAlt={guide.title}
          className={classes.picture}
        />
      )}

      {guide.description && (
        <Typography variant="textBig" className={classes.description}>
          {guide.description}
        </Typography>
      )}
    </Box>
  );
};

export default GuideHeader;
