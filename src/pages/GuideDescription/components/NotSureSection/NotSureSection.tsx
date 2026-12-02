import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { GuideRecommendedItem } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import styles from './NotSureSection.styles';

interface NotSureSectionProps {
  title: string;
  items: GuideRecommendedItem[];
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'NotSureSection' });

const NotSureSection: React.FC<NotSureSectionProps> = ({ title, items, className }) => {
  const classes = useStyles();

  const handleCardClick = (item: GuideRecommendedItem) => {
    if (!item.link) return;
    window.open(item.link, '_blank', 'noreferrer');
  };

  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h3Landing" data-xpath="section-heading">{title}</Typography>
      <Box className={classes.cards}>
        {items.map((item) => (
          <Box
            key={item.id}
            className={clsx(classes.card, item.link && classes.cardClickable)}
            onClick={item.link ? () => handleCardClick(item) : undefined}
            role={item.link ? 'button' : undefined}
            tabIndex={item.link ? 0 : undefined}
            onKeyPress={item.link ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardClick(item);
              }
            } : undefined}
          >
            {item.image?.url && (
              <Box className={classes.cardImageWrapper}>
                <img
                  src={getPublicImageUrl(item.image.url)}
                  alt={item.image.alt ?? item.title}
                  className={classes.cardImage}
                />
                <Box className={classes.cardGradient} />
              </Box>
            )}
            <Box className={clsx(classes.cardContent, item.image?.url && classes.cardContentWithImage)}>
              <Box className={classes.cardText}>
                <Typography variant="accentXLBold">{item.title}</Typography>
                {item.description && (
                  <Typography variant="textRegular">{item.description}</Typography>
                )}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default NotSureSection;
