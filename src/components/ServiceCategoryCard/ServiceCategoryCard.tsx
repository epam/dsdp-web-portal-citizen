import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import ImagePlaceholder from 'components/ImagePlaceholder';
import LayoutListIcon from 'components/LayoutListIcon';
import CardSeeMore from 'components/CardSeeMore';
import Typography from '#web-components/components/Typography';
import { CmsFlatMedia, ServiceCategory } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import styles from './ServiceCategoryCard.styles';

export interface ServiceCategoryCardProps {
  category: ServiceCategory;
  availableServicesCaption?: string;
  seeMoreCaption?: string | null;
  defaultCategoryImage?: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
  onClick?: () => void;
}

const useStyles = makeStyles(styles, { name: 'ServiceCategoryCard' });

export default function ServiceCategoryCard({
  category, availableServicesCaption, seeMoreCaption, defaultCategoryImage, onClick,
}: Readonly<ServiceCategoryCardProps>) {
  const classes = useStyles();
  const image = category.image ?? defaultCategoryImage ?? null;

  return (
    <Box
      className={clsx(classes.root, { [classes.clickable]: !!onClick })}
      role={onClick ? 'link' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(event) => event.key === 'Enter' && onClick?.()}
      data-disable-in-preview
    >
      <Box className={classes.image}>
        {image ? (
          <img
            src={getPublicImageUrl(image.url)}
            alt={image.alt ?? category.name}
          />
        ) : <ImagePlaceholder />}
      </Box>

      <Box className={classes.description}>
        <Typography variant="h2" className={classes.title}>{category.name}</Typography>

        <Box className={classes.counter}>
          <LayoutListIcon className={classes.counterIcon} />
          <Typography variant="textRegularCompact">
            {availableServicesCaption
              ? `${availableServicesCaption}: ${category.services?.length ?? 0}`
              : String(category.services?.length ?? 0)}
          </Typography>
        </Box>

        {seeMoreCaption && <CardSeeMore caption={seeMoreCaption} className={classes.seeMore} />}
      </Box>
    </Box>
  );
}
