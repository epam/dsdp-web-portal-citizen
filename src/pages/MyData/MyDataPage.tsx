import React, { useCallback, useEffect } from 'react';
import PublicPage from 'components/Layouts/Public/PublicPage';
import { Box } from '@material-ui/core';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import useAuthentication from 'hooks/useAuthentication';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import { ROUTES } from 'constants/routes';
import { API_URL } from 'constants/baseUrl';
import {
  getMyDataRequest,
  selectMyData,
  selectMyDataLoading,
} from 'store/cmsContent';
import StarIconItemsSection from 'components/StarIconItemsSection';
import BigTagsSection from 'components/BigTagsSection';
import FeedbackSection from 'components/FeedbackSection';

import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import Typography from '#web-components/components/Typography';
import Grid from '#web-components/components/Grid';
import { MyDataSidebar } from './components';
import { useStyles } from './MyDataPage.styles';

export default function MyDataPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();
  const auth = useAuthentication();
  const navigate = useNavigate();
  const isLoading = useSelector(selectMyDataLoading);
  const myData = useSelector(selectMyData);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  const handleViewMyDataClick = useCallback(() => {
    if (auth.authenticated) {
      navigate(ROUTES.CARD_LIST);
    } else {
      window.location.assign(`${API_URL}${ROUTES.CARD_LIST}`);
    }
  }, [auth.authenticated, navigate]);

  useEffect(() => {
    dispatch(getMyDataRequest());
  }, [dispatch, i18n.language]);

  return (
    <PublicPage error={criticalError} onLoginClick={auth.login} isLoading={isLoading} showGradientBackground>
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('components:breadcrumbs.myData') },
        ]}
      />
      {myData?.title && (
        <Typography variant="h2Landing">{myData.title}</Typography>
      )}
      <Grid container spacing={4} className={classes.contentWrapper}>
        <Grid item xs={12} tabletL={8} className={classes.mainContent}>
          {myData && (
            <Box className={classes.container}>
              {myData.description && (
                <Typography variant="textBig">{myData.description}</Typography>
              )}

              {myData.availableInformationSection && (
                <StarIconItemsSection
                  section={myData.availableInformationSection}
                />
              )}

              {myData.dataProviders && myData.dataProviders.items.length > 0 && (
                <BigTagsSection
                  title={myData.dataProviders.title}
                  items={myData.dataProviders.items}
                />
              )}

              {myData.feedbackSection && (
                <FeedbackSection feedbackSection={myData.feedbackSection} />
              )}
            </Box>
          )}
        </Grid>

        <Grid item xs={12} tabletL={4} className={classes.sidebar}>
          {myData?.sidebar && (
            <MyDataSidebar sidebar={myData.sidebar} onViewMyDataClick={handleViewMyDataClick} />
          )}
        </Grid>
      </Grid>
    </PublicPage>
  );
}
