import React, { useContext, useLayoutEffect } from 'react';
import { makeStyles } from '@material-ui/core';
import Loader from '#web-components/components/Loader2';
import useDelayedFlag from 'hooks/useDelayedFlag';
import { X_PATH } from 'constants/xPath';
import PublicLayoutContext, { DEFAULT_PAGE_LAYOUT, PublicPageLayout } from './PublicLayoutContext';
import styles from './PublicPage.styles';

const useStyles = makeStyles(styles, { name: 'PublicPage' });

// Short enough to cover the page before it's noticed, long enough to skip near-instant loads.
const LOADER_DELAY_MS = 100;

export interface PublicPageProps extends PublicPageLayout {
  children?: React.ReactNode;
  isLoading?: boolean;
}

export default function PublicPage({ children, isLoading = false, ...layout }: Readonly<PublicPageProps>) {
  const classes = useStyles();
  const { setPageLayout } = useContext(PublicLayoutContext);
  const showLoader = useDelayedFlag(isLoading, LOADER_DELAY_MS);

  // Layout effects apply before paint, so the new page never shows the previous page's layout.
  useLayoutEffect(() => {
    setPageLayout(layout);
  });

  useLayoutEffect(() => () => setPageLayout(DEFAULT_PAGE_LAYOUT), [setPageLayout]);

  // The layout shows the error full screen; the page stays mounted to keep reporting it.
  if (layout.error) {
    return null;
  }

  return (
    <>
      <Loader show={showLoader} data-xpath={X_PATH.componentLoader} />
      <div className={classes.root}>{children}</div>
    </>
  );
}
