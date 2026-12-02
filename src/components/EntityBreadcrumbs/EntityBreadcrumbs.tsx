import React from 'react';
import {
  Breadcrumbs, makeStyles, useMediaQuery, useTheme,
} from '@material-ui/core';
import { useNavigate } from 'react-router';
import clsx from 'clsx';
import styles from './EntityBreadcrumbs.styles';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface EntityBreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'EntityBreadcrumbs' });

export default function EntityBreadcrumbs({ items, className }: Readonly<EntityBreadcrumbsProps>) {
  const classes = useStyles();
  const theme = useTheme();
  const isTabletOrBelow = useMediaQuery(theme.breakpoints.down('tabletL'));
  const navigate = useNavigate();

  return (
    <Breadcrumbs
      className={clsx(classes.root, className)}
      separator=">"
      maxItems={isTabletOrBelow ? 2 : undefined}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isClickable = !isLast && !!item.path;

        if (isClickable) {
          return (
            <button
              key={item.label}
              type="button"
              className={classes.breadcrumbLink}
              data-disable-in-preview
              // only clickable items here, so path is guaranteed to be defined
              // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
              onClick={() => navigate(item.path!)}
            >
              {item.label}
            </button>
          );
        }

        return (
          <span key={item.label} className={classes.breadcrumbCurrent}>
            {item.label}
          </span>
        );
      })}
    </Breadcrumbs>
  );
}
