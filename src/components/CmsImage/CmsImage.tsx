import React from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core';
import { getPublicImageUrl } from 'utils/image';
import type { CmsFlatMedia } from 'api/cms';
import styles from './CmsImage.styles';

const useStyles = makeStyles(styles, { name: 'CmsImage' });

export interface CmsImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  media: CmsFlatMedia;
  format?: keyof NonNullable<CmsFlatMedia['formats']>;
  fallbackAlt?: string;
}

export default function CmsImage({
  media, format, fallbackAlt, className, ...rest
}: Readonly<CmsImageProps>) {
  const src = getPublicImageUrl(
    (format && media.formats?.[format]) ?? media.url,
  );

  const objectPosition = media.focalPoint
    ? `${media.focalPoint.x}% ${media.focalPoint.y}%`
    : undefined;

  const classes = useStyles({ objectPosition });

  return (
    <img
      {...rest}
      src={src}
      alt={media.alt ?? fallbackAlt ?? ''}
      className={clsx(classes.image, className)}
    />
  );
}
