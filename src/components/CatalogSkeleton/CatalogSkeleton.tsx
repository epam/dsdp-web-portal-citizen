import React from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import Skeleton from 'components/Skeleton';
import styles from './CatalogSkeleton.styles';

export type CatalogSkeletonVariant = 'business-event' | 'category' | 'provider' | 'service';

export interface CatalogCardsSkeletonProps {
  variant: CatalogSkeletonVariant;
  count?: number;
  // the list container of the page, so the skeleton cards get the same grid as the real ones
  className?: string;
}

const DEFAULT_COUNT: Record<CatalogSkeletonVariant, number> = {
  'business-event': 2,
  category: 4,
  provider: 2,
  service: 3,
};

const TAB_WIDTHS = [138, 90, 138];

const useStyles = makeStyles(styles, { name: 'CatalogSkeleton' });

function CardSkeleton({ variant }: Readonly<{ variant: CatalogSkeletonVariant }>) {
  const classes = useStyles();
  const cardClass = {
    'business-event': classes.cardEvent,
    category: classes.cardCategory,
    provider: classes.cardProvider,
    service: classes.cardService,
  }[variant];

  const imageClass = {
    'business-event': classes.imageEvent,
    category: classes.imageCategory,
    provider: classes.imageProvider,
    service: classes.imageService,
  }[variant];

  return (
    <div className={clsx(classes.card, cardClass)}>
      <Skeleton className={clsx(classes.image, imageClass)} />
      <div className={classes.text}>
        <Skeleton width={337} height={24} />
        {variant === 'category' ? (
          <div className={classes.textGroup}>
            <Skeleton width={286} />
            <Skeleton width={161} />
          </div>
        ) : (
          <div className={classes.textGroup}>
            <Skeleton />
            <Skeleton width="90%" />
            <Skeleton width="60%" />
          </div>
        )}
        <Skeleton width={variant === 'service' ? 320 : 124} />
      </div>
    </div>
  );
}

export function CatalogCardsSkeleton({
  variant, count = DEFAULT_COUNT[variant], className,
}: Readonly<CatalogCardsSkeletonProps>) {
  const { t } = useTranslation('components');

  return (
    <div className={className} role="status" aria-busy aria-label={t('loading')} data-xpath="catalog-skeleton">
      {Array.from({ length: count }, (_, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <CardSkeleton key={index} variant={variant} />
      ))}
    </div>
  );
}

export function CatalogTabsSkeleton() {
  const classes = useStyles();
  const { t } = useTranslation('components');

  return (
    <div className={classes.tabs} role="status" aria-busy aria-label={t('loading')} data-xpath="catalog-tabs-skeleton">
      {TAB_WIDTHS.map((width, index) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={index}
          className={clsx(classes.tab, { [classes.tabFirst]: index === 0, [classes.tabsMobileHidden]: index > 0 })}
        >
          <Skeleton width={width} />
        </div>
      ))}
    </div>
  );
}
