import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import ImagePlaceholder from 'components/ImagePlaceholder';
import LayoutListIcon from 'components/LayoutListIcon';
import CardSeeMore from 'components/CardSeeMore';
import Typography from '#web-components/components/Typography';
import { CmsFlatMedia, ServiceProvider } from 'api/cms';
import { getPublicImageUrl } from 'utils/image';
import styles from './ServiceProviderCard.styles';

export interface ServiceProviderCardProps {
  provider: ServiceProvider;
  availableServicesCaption?: string;
  seeMoreCaption?: string | null;
  defaultProviderImage?: Pick<CmsFlatMedia, 'url' | 'alt'> | null;
  onClick?: () => void;
}

const useStyles = makeStyles(styles, { name: 'ServiceProviderCard' });

export default function ServiceProviderCard({
  provider,
  availableServicesCaption,
  seeMoreCaption,
  defaultProviderImage,
  onClick,
}: Readonly<ServiceProviderCardProps>) {
  const classes = useStyles();
  const logo = provider.logo ?? defaultProviderImage ?? null;

  return (
    <Box
      className={clsx(classes.root, { [classes.clickable]: !!onClick })}
      role={onClick ? 'link' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(event) => event.key === 'Enter' && onClick?.()}
      data-disable-in-preview
    >
      <Box className={classes.logo}>
        {logo ? (
          <img
            src={getPublicImageUrl(logo.url)}
            alt={logo.alt ?? provider.name}
          />
        ) : <ImagePlaceholder />}
      </Box>

      <Box className={classes.description}>
        <Box className={classes.text}>
          <Typography variant="h2" className={classes.title}>{provider.name}</Typography>

          {provider.description && (
            <Typography variant="textBig" className={classes.descriptionText}>
              {provider.description}
            </Typography>
          )}

          <Box className={classes.counter}>
            <LayoutListIcon className={classes.counterIcon} />
            <Typography variant="textRegularCompact">
              {availableServicesCaption
                ? `${availableServicesCaption}: ${provider.services?.length ?? 0}`
                : String(provider.services?.length ?? 0)}
            </Typography>
          </Box>
        </Box>

        {seeMoreCaption && <CardSeeMore caption={seeMoreCaption} className={classes.seeMore} />}
      </Box>
    </Box>
  );
}
