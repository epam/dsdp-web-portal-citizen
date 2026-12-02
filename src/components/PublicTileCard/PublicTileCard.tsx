import React, { useMemo } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useNavigate } from 'react-router';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { CmsUploadedDocument } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import { ROUTES } from 'constants/routes';
import TagsContainer, { CategoryItem } from 'components/TagsContainer';
import styles from './PublicTileCard.styles';

export interface PublicTileCardData {
  id: string | number;
  documentId?: string;
  title: string;
  description?: string;
  icon?: CmsUploadedDocument | null;
}

export interface PublicTileCardProps {
  item: PublicTileCardData;
  tags?: CategoryItem[];
  defaultImage?: Pick<CmsUploadedDocument, 'url' | 'alternativeText'> | null;
  layout?: 'vertical' | 'horizontal';
  onClick?: () => void;
  className?: string;
  'data-xpath'?: string;
  carouselMode?: boolean;
  imageSrc?: string;
  classes?: Partial<ReturnType<typeof useStyles>>;
}

const useStyles = makeStyles(styles, { name: 'PublicTileCard' });

export default function PublicTileCard({
  item,
  tags = [],
  defaultImage,
  layout = 'horizontal',
  onClick,
  className,
  'data-xpath': dataXpath,
  carouselMode,
  imageSrc,
  classes: externalClasses,

}: Readonly<PublicTileCardProps>) {
  const classes = useStyles({ classes: externalClasses });
  const navigate = useNavigate();

  const image = useMemo(() => {
    if (imageSrc) {
      return {
        url: imageSrc,
        alt: item.title,
        isDefault: true,
      };
    }
    if (item.icon) {
      return {
        url: getPublicImageUrl(item.icon.url),
        alt: item.icon.alternativeText ?? item.title,
        isDefault: false,
      };
    }
    if (defaultImage) {
      return {
        url: getPublicImageUrl(defaultImage.url),
        alt: defaultImage.alternativeText ?? item.title,
        isDefault: true,
      };
    }
    return null;
  }, [imageSrc, item.icon, item.title, defaultImage]);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (item.documentId) {
      navigate(ROUTES.SERVICE_DESCRIPTION.replace(':serviceId', item.documentId));
    }
  };

  const isVertical = layout === 'vertical';

  return (
    <Box
      className={clsx(
        classes.root,
        isVertical ? classes.rootVertical : classes.rootHorizontalMobile,
        carouselMode && classes.carouselMode,
        className,
      )}
      data-xpath={dataXpath}
      onClick={handleClick}
      data-disable-in-preview
    >
      <Box
        className={clsx(classes.imageWrapper, {
          [classes.carouselImageWrapper]: carouselMode,
          [classes.imageWrapperVertical]: !carouselMode && isVertical,
          [classes.imageWrapperHorizontalMobile]: !carouselMode && !isVertical,
        })}
      >
        {image && (
          <>
            <Box className={clsx(classes.bgPattern, classes.bgPattern1)} />
            <Box className={clsx(classes.bgPattern, classes.bgPattern2)} />
            <Box className={clsx(classes.bgPattern, classes.bgPattern3)} />
          </>
        )}
        {image && (
          image.isDefault ? (
            <img
              className={clsx(classes.icon, classes.iconDefault)}
              src={image.url}
              alt={image.alt}
            />
          ) : (
            <Box
              className={clsx(classes.icon, classes.iconColored)}
              role="img"
              aria-label={image.alt}
              style={{
                maskImage: `url('${image.url}')`,
                WebkitMaskImage: `url('${image.url}')`,
              }}
            />
          )
        )}

      </Box>

      <Box className={clsx(classes.description, {
        [classes.carouselDescription]: carouselMode,
        [classes.justifyCenter]: !item.description,
      })}
      >
        <Box className={classes.textBlock}>
          <Typography variant="accentXLBold" className={classes.title}>
            {item.title}
          </Typography>
          {item.description && (
            <Typography variant="textRegular" className={classes.descriptionText}>
              {item.description}
            </Typography>
          )}
        </Box>

        {tags.length > 0 && (
          <TagsContainer categories={tags} className={classes.tags} />
        )}
      </Box>
    </Box>
  );
}
