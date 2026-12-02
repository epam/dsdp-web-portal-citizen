import React, { useCallback, useEffect, useMemo } from 'react';
import PublicPage from 'components/Layouts/Public/PublicPage';
import { Box, makeStyles } from '@material-ui/core';
import { useParams } from 'react-router';
import { ROUTES } from 'constants/routes';
import { PenNibIcon } from '@phosphor-icons/react';

import {
  getServiceByIdRequest,
  selectCurrentService,
  selectCurrentServiceLoading,
} from 'store/cmsContent';
import { selectCurrentUserInfo } from 'store/currentUser';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { BUSINESS_ROLES, BUSINESS_ROLE_LABEL_KEYS } from 'constants/roles';
import Typography from '#web-components/components/Typography';
import { formatLocalizedDate } from '#web-components/utils';
import Markdown from 'components/Markdown';
import {
  ServiceHeader,
  ServiceExplained,
  ApplicationProcessSection,
  FaqSection,
  StarIconItemsSection,
  WhoCanUseSection,
  RequirementsSection,
  LegalBasisSection,
  FeedbackSection,
  ServiceSidebar,
} from './components';
import styles from './ServiceDescription.styles';

const useStyles = makeStyles(styles, { name: 'ServiceDescription' });

export default function ServiceDescription() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const params = useParams<{ serviceId: string }>();
  const { t, i18n } = useTranslation();
  const isLoading = useSelector(selectCurrentServiceLoading);
  const serviceDescription = useSelector(selectCurrentService);
  const currentUserInfo = useSelector(selectCurrentUserInfo);
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);

  const userBusinessRole = useMemo(
    () => {
      if (!currentUserInfo?.roles?.length) return null;
      const role = currentUserInfo.roles.find(
        (r): r is BUSINESS_ROLES => Object.values(BUSINESS_ROLES).includes(r as BUSINESS_ROLES),
      );
      return role ?? null;
    },
    [currentUserInfo?.roles],
  );

  const isApplyDisabledByRole = useMemo(() => {
    const serviceRoles = serviceDescription?.roles;
    if (!serviceRoles?.length || !userBusinessRole) return false;
    const userRoleKey = BUSINESS_ROLE_LABEL_KEYS[userBusinessRole];
    return !serviceRoles.some(
      (r) => BUSINESS_ROLE_LABEL_KEYS[r.role as BUSINESS_ROLES] === userRoleKey,
    );
  }, [serviceDescription?.roles, userBusinessRole]);

  const formattedDate = serviceDescription
    ? formatLocalizedDate(
      serviceDescription.updatedAt || serviceDescription.createdAt,
      i18n.language,
    )
    : null;

  const handleApplyClick = useCallback(() => {
    const { applyButton, serviceKey } = serviceDescription || {};

    if (applyButton?.externalUrl) {
      window.open(applyButton.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (serviceKey) {
      window.location.href = (ENVIRONMENT_VARIABLES.apiUrl || window.location.origin)
        ?.concat(ROUTES.PROCESS_START_FORM.replace(':processDefinitionKey', serviceKey) || '');
    }
  }, [serviceDescription]);

  useEffect(() => {
    dispatch(getServiceByIdRequest(params.serviceId || ''));
  }, [dispatch, params.serviceId, i18n.language]);

  return (
    <PublicPage error={criticalError} isLoading={isLoading} showGradientBackground>
      <ServiceHeader
        serviceDescription={serviceDescription}
      />

      <Box className={classes.contentWrapper}>
        <Box className={classes.mainContent}>
          <Box className={classes.container}>
            {serviceDescription && (
              <>
                <Box className={classes.lead}>
                  <Box className={classes.intro}>
                    {formattedDate && (
                      <Box className={classes.metaRow}>
                        <Box className={classes.metaIconCircle}>
                          <PenNibIcon size={18} weight="fill" />
                        </Box>
                        <Box>
                          <Typography variant="textSmall">{t('servicePage.serviceType')}</Typography>
                          <Box className={classes.metaDateRow}>
                            <Typography variant="textSmall" className={classes.metaDateLabel}>
                              {t('servicePage.updatedOn')}
                            </Typography>
                            <Typography variant="textSmall" className={classes.metaDate}>
                              {formattedDate}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    )}
                    {/* records created before the Intro field existed fall back to the card description */}
                    <Box className={classes.introText}>
                      <Markdown textVariant="textBig" textColor="primary">
                        {serviceDescription.intro || serviceDescription.description}
                      </Markdown>
                    </Box>
                  </Box>

                  {serviceDescription.serviceExplanation?.description && (
                    <ServiceExplained serviceExplanation={serviceDescription.serviceExplanation} />
                  )}
                </Box>

                {serviceDescription.benefitsSection
                  && serviceDescription.benefitsSection.items.length > 0 && (
                  <StarIconItemsSection
                    section={serviceDescription.benefitsSection}
                    variant="compact"
                  />
                )}

                {serviceDescription.whoCanUse
                  && (serviceDescription.whoCanUse.targetAudience.length > 0
                    || serviceDescription.whoCanUse.eligibilityRequirements.length > 0) && (
                    <WhoCanUseSection whoCanUse={serviceDescription.whoCanUse} />
                )}

                {serviceDescription.requirements?.groups?.length > 0 && (
                  <RequirementsSection requirements={serviceDescription.requirements} />
                )}

                {serviceDescription.applicationProcess?.steps?.length > 0 && (
                  <ApplicationProcessSection
                    title={serviceDescription.applicationProcess.title}
                    description={serviceDescription.applicationProcess.description}
                    steps={serviceDescription.applicationProcess.steps}
                  />
                )}

                {serviceDescription.legalBasis?.summary && (
                  <LegalBasisSection legalBasis={serviceDescription.legalBasis} />
                )}

                {serviceDescription.faq?.questions?.length > 0 && (
                  <FaqSection faq={serviceDescription.faq} landing titleVariant="h2" />
                )}

                {(serviceDescription.feedbackSection?.title || serviceDescription.feedbackSection?.email) && (
                  <FeedbackSection feedbackSection={serviceDescription.feedbackSection} variant="contact" />
                )}
              </>
            )}
          </Box>
        </Box>

        <Box className={classes.sidebar}>
          {serviceDescription && (
            <ServiceSidebar
              serviceDescription={serviceDescription}
              onApplyClick={handleApplyClick}
              isApplyDisabledByRole={isApplyDisabledByRole}
            />
          )}
        </Box>
      </Box>
    </PublicPage>
  );
}
