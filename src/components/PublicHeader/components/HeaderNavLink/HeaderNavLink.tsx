import React from 'react';
import { Link as RouterLink } from 'react-router';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import type { CmsNavItem } from 'api/cms';
import Link from '#web-components/components/Link';
import styles from './HeaderNavLink.styles';

export interface HeaderNavLinkProps {
  item: CmsNavItem;
  selected?: boolean;
}

const useStyles = makeStyles(styles, { name: 'HeaderNavLink' });

export default function HeaderNavLink({ item, selected }: Readonly<HeaderNavLinkProps>) {
  const classes = useStyles();

  return (
    <Link
      to={item.link}
      className={clsx(classes.root, { [classes.selected]: selected })}
      {...(item.isExternal
        ? { target: '_blank', rel: 'noopener noreferrer' }
        : { component: RouterLink })}
    >
      {item.label}
    </Link>
  );
}
