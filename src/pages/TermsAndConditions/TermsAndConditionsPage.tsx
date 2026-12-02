import React, { useEffect } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import PublicPage from 'components/Layouts/Public/PublicPage';
import useAuthentication from 'hooks/useAuthentication';
import Typography from '#web-components/components/Typography';
import { formatLocalizedDate, formatLocalizedTime } from '#web-components/utils';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import Markdown from 'components/Markdown';
import { ROUTES } from 'constants/routes';
import {
  getTermsAndConditionsRequest,
  selectTermsAndConditions,
  selectTermsAndConditionsLoading,
} from 'store/cmsContent';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import styles from './TermsAndConditionsPage.styles';

const useStyles = makeStyles(styles, { name: 'TermsAndConditionsPage' });

export default function TermsAndConditionsPage() {
  const auth = useAuthentication();
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation('components');
  const isLoading = useSelector(selectTermsAndConditionsLoading);
  const termsAndConditions = useSelector(selectTermsAndConditions);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  useEffect(() => {
    dispatch(getTermsAndConditionsRequest());
  }, [dispatch, i18n.language]);

  return (
    <PublicPage error={criticalError} onLoginClick={auth.login} isLoading={isLoading} showGradientBackground>
      <EntityBreadcrumbs
        items={[
          { label: t('breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('breadcrumbs.termsAndConditions') },
        ]}
      />
      <Typography variant="h2Landing" className={classes.title}>
        {termsAndConditions?.title}
      </Typography>
      <div className={classes.contentContainer}>
        {termsAndConditions?.updatedAt && (
          <Box className={classes.metaRow}>
            <Typography variant="textRegular" className={classes.updatedOnLabel}>
              {t('breadcrumbs.updatedOn')}
            </Typography>
            <Typography variant="textRegular">
              {formatLocalizedDate(termsAndConditions.updatedAt, i18n.language)}
              {' \u2022 '}
              {formatLocalizedTime(termsAndConditions.updatedAt, i18n.language)}
            </Typography>
          </Box>
        )}
        {termsAndConditions?.content && (
          <Markdown>{termsAndConditions.content}</Markdown>
        )}
      </div>
    </PublicPage>
  );
}
