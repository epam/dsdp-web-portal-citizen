import { Box, makeStyles } from '@material-ui/core';
import React, {
  useCallback, useEffect, useMemo, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { Outlet, ScrollRestoration, useNavigate } from 'react-router';
import clsx from 'clsx';
import isEqual from 'lodash/isEqual';
import Footer from 'components/Footer';
import { getHeaderRequest, getSignInModalRequest } from 'store/cmsContent';
import PublicHeader from 'components/PublicHeader/PublicHeader';
import GovernmentBanner from 'components/GovernmentBanner/GovernmentBanner';
import Container from '#web-components/components/Container';
import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import PublicError from 'pages/PublicError';
import PublicLayoutContext, { DEFAULT_PAGE_LAYOUT, PublicPageLayout } from './PublicLayoutContext';
import styles from './PublicLayout.styles';

const useStyles = makeStyles(styles, { name: 'PublicLayout' });

// Route layout shared by public pages: header and footer stay mounted across navigation,
// and each page describes what it needs through PublicPage.
export default function PublicLayout() {
  const { i18n } = useTranslation('text');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useAuthentication();
  const [pageLayoutState, setPageLayoutState] = useState<PublicPageLayout>(DEFAULT_PAGE_LAYOUT);
  const {
    error, errorSubtitle, errorDescription, className, onLoginClick,
    showGradientBackground, fullWidthContent, classes: customClasses,
  } = pageLayoutState;

  const setPageLayout = useCallback((layout: PublicPageLayout) => {
    setPageLayoutState((prev) => (isEqual(prev, layout) ? prev : layout));
  }, []);
  const contextValue = useMemo(() => ({ setPageLayout }), [setPageLayout]);

  const handleLoginClick = useMemo(
    () => onLoginClick ?? (
      auth.authenticated
        ? () => navigate(ROUTES.PROCESS_INSTANCE_LIST)
        : auth.login
    ),
    [onLoginClick, auth.authenticated, auth.login, navigate],
  );
  const handleChangeLanguage = useCallback((lang: string) => {
    void i18n.changeLanguage(lang);
  }, [i18n]);

  const classes = useStyles({ classes: customClasses });
  const languageList = ENVIRONMENT_VARIABLES.supportedLanguages;

  useEffect(() => {
    if (i18n.language) {
      dispatch(getHeaderRequest());
      dispatch(getSignInModalRequest());
    }
  }, [dispatch, i18n.language]);

  return (
    <PublicLayoutContext.Provider value={contextValue}>
      {error && (
        <PublicError
          error={error}
          errorSubtitle={errorSubtitle}
          errorDescription={errorDescription}
        />
      )}
      <Container
        spacing={0}
        classes={{
          root: clsx(
            className,
            classes.root,
            showGradientBackground && classes.gradientBackground,
            error && classes.hidden,
          ),
        }}
      >
        <GovernmentBanner />
        <Box className={classes.header}>
          <Box className={classes.headerInner}>
            <PublicHeader
              onLoginClick={handleLoginClick}
              languageList={languageList}
              language={i18n.language}
              onChangeLanguage={handleChangeLanguage}
            />
          </Box>
        </Box>

        <Box className={clsx(classes.content, fullWidthContent && classes.contentFullWidth)}>
          <Outlet />
        </Box>
        <ScrollRestoration />
        <Footer />
      </Container>
    </PublicLayoutContext.Provider>
  );
}
