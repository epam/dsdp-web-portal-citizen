import React from 'react';
import { Box, makeStyles, useMediaQuery } from '@material-ui/core';
import { useNavigate } from 'react-router';
import { ArrowRightIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { HeroBlockData } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import useCtaButtonSize from '../../useCtaButtonSize';
import styles from './HeroBlock.styles';

export type HeroBlockProps = {
  block: HeroBlockData;
};

const VIDEO_URL_PATTERN = /\.(mp4|webm)(\?.*)?$/i;

const isVideo = (url: string) => VIDEO_URL_PATTERN.test(url);

const useStyles = makeStyles(styles, { name: 'HeroBlock' });

const HeroBlock: React.FC<HeroBlockProps> = ({ block }) => {
  const { title, description, cta } = block;
  const backgroundImage = block.backgroundImage ? getPublicImageUrl(block.backgroundImage.url) : undefined;
  const classes = useStyles();
  const navigate = useNavigate();
  const ctaButtonSize = useCtaButtonSize();
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const handleCtaClick = async () => {
    if (!cta) return;
    if (cta.isExternal) {
      window.open(cta.link, '_blank', 'noreferrer');
    } else {
      await navigate(cta.link);
    }
  };

  return (
    <Box className={classes.section}>
      <Box className={classes.searchBox}>
        <Box className={classes.innerSearchBox}>
          {backgroundImage && (
            <Box className={classes.imageWrapper} aria-hidden="true">
              {isVideo(backgroundImage) ? (
                <video
                  src={backgroundImage}
                  className={classes.image}
                  autoPlay={!prefersReducedMotion}
                  loop
                  muted
                  playsInline
                  preload="auto"
                />
              ) : (
                <img src={backgroundImage} alt="" className={classes.image} />
              )}
            </Box>
          )}
          <Box className={classes.heroContent}>
            <Typography variant="h3" className={classes.title}>{title}</Typography>
            {description && (
              <Typography variant="textBig" className={classes.searchBoxDescription}>
                {description}
              </Typography>
            )}
            {cta?.link && cta.label && (
              <Button
                variant={ButtonVariants.secondary}
                size={ctaButtonSize}
                className={classes.ctaButton}
                onClick={handleCtaClick}
              >
                {cta.label}
                <ArrowRightIcon size={24} className={classes.ctaIcon} />
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default HeroBlock;
