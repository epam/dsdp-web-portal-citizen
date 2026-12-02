import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import InlineButton from '#web-components/components/InlineButton';
import { BusinessEvent } from 'api/cms';
import CmsImage from 'components/CmsImage';
import ImagePlaceholder from 'components/ImagePlaceholder';
import { ArrowRightIcon } from '@phosphor-icons/react';
import styles from './BusinessEventCard.styles';

export interface BusinessEventCardProps {
  event: BusinessEvent;
  reversed?: boolean;
  seeMoreCaption?: string | null;
  onSeeMore?: () => void;
}

const useStyles = makeStyles(styles, { name: 'BusinessEventCard' });

export default function BusinessEventCard({
  event,
  reversed = false,
  seeMoreCaption,
  onSeeMore,
}: Readonly<BusinessEventCardProps>) {
  const classes = useStyles();

  return (
    <Box
      className={clsx(classes.root, { [classes.rootReversed]: reversed, [classes.clickable]: !!onSeeMore })}
      onClick={onSeeMore}
    >
      <Box className={classes.image}>
        {event.logo ? (
          <CmsImage
            media={event.logo}
            fallbackAlt={event.name}
          />
        ) : <ImagePlaceholder />}
      </Box>

      <Box className={classes.description}>
        <Box className={classes.textBlock}>
          <Typography variant="h2" className={classes.title}>{event.name}</Typography>

          <Box className={classes.body}>
            {event.description && (
              <Typography variant="textBig">{event.description}</Typography>
            )}

            {event.bulletPoints.length > 0 && (
              <Box className={classes.bulletList}>
                {event.bulletPoints.map((point) => (
                  <Box key={point.id} className={classes.bulletItem}>
                    <Typography variant="accentMediumCompact">{point.value}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>

        {onSeeMore && seeMoreCaption && (
          <InlineButton
            size="large"
            onLinkClick={(clickEvent) => {
              clickEvent.stopPropagation();
              onSeeMore();
            }}
            rightIcon={<ArrowRightIcon size={24} />}
            classes={{ link: classes.seeMore, title: classes.seeMoreTitle }}
            data-disable-in-preview
          >
            <Typography variant="linkBig" component="span">{seeMoreCaption}</Typography>
          </InlineButton>
        )}
      </Box>
    </Box>
  );
}
