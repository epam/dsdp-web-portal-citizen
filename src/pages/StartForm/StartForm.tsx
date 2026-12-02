import React, {
  useCallback, useEffect, useMemo, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, NavLink as RouterNavLink, useNavigate } from 'react-router';
import isEmpty from 'lodash/isEmpty';
import { Box } from '@material-ui/core';

import {
  selectProcessDefinitionForm,
  selectProcessDefinitionFormValidationErrors,
  selectProcessDefinitionLoading,
  selectProcessDefinitionError,
  getProcessDefinitionFormRequest,
  selectProcessDefinitionFormError,
  getProcessDefinitionFormClean,
  selectStartFormSubmissionData,
} from 'store/processDefinitions';
import StandardLayout from 'components/Layouts/Standard';
import { X_PATH } from 'constants/xPath';
import { ROUTES } from 'constants/routes';
import useQuery from 'hooks/useQuery';
import { selectCurrentUserInfo } from 'store/currentUser';
import { FormEvalContext, FormSubmission } from 'types/form';
import { createApplicationRequest } from 'store/applications';
import { fileUrlTransformer } from 'utils/form';
import Form from '#web-components/components/Form';
import RouterPrompt from '#shared/utils/RouterPrompt';
import { b64UrlDecodeUnicode } from '#web-components/utils/common';
import FlashMessage from '#web-components/components/FlashMessage';
import Grid from '#web-components/components/Grid';
import { filterComponents, isSaveButton, prepareNavigationPath } from '#web-components/components/Form/utils';
import { ButtonComponent, FORMIO_EVENT } from '#web-components/components/Form/types';
import { getEvalContext, getResourceBundlesFromNamespaces } from '#shared/utils/common';
import { FORM_RENDERER_NS, REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import { getLocalizedMessage } from '#shared/utils/formData';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';

const validationMessagesProps = {
  flashMessagesProps: {
    iconsComponent: FlashMessageIcon,
    xpathConfig: {
      messageBlock: X_PATH.validationMessage,
      titleBlock: X_PATH.validationMessageTitle,
    },
  },
};

interface Params {
  processDefinitionKey: string;
}

export default function StartForm() {
  const { t, i18n } = useTranslation('pages');
  const form = useSelector(selectProcessDefinitionForm);
  const isLoading = useSelector(selectProcessDefinitionLoading);
  const userInfo = useSelector(selectCurrentUserInfo);
  const validationErrors = useSelector(selectProcessDefinitionFormValidationErrors);
  const error = useSelector(selectProcessDefinitionError);
  const formError = useSelector(selectProcessDefinitionFormError);
  const formSubmission = useSelector(selectStartFormSubmissionData);
  const params = useParams() as unknown as Params;
  const queryParams = useQuery();
  const queryDataBase64 = queryParams.get('data') || '';
  const navigate = useNavigate();
  const queryDataJSON = b64UrlDecodeUnicode(queryDataBase64);
  const queryData = useMemo(() => {
    try {
      return { data: JSON.parse(queryDataJSON) };
    } catch {
      return { data: {} };
    }
  }, [queryDataJSON]);
  const dispatch = useDispatch();
  const [isFormDirty, setFormDirty] = useState(false);

  const preparedComponents = useMemo(() => {
    return filterComponents<ButtonComponent>(
      form?.components || [],
      (component) => !(component?.type === 'button' && isSaveButton(component.action)),
    );
  }, [form?.components]);

  const componentsTransformer = useMemo(() => fileUrlTransformer(), []);

  const formEvalContext: FormEvalContext = useMemo(() => getEvalContext<FormEvalContext>(
    ENVIRONMENT_VARIABLES.language,
    ENVIRONMENT_VARIABLES.supportedLanguages,
    {
      formVariables: null,
      currentUser: userInfo,
    },
  ), [userInfo]);

  const formI18n = useMemo(() => ({
    bundle: getResourceBundlesFromNamespaces(
      i18n,
      [FORM_RENDERER_NS, REGULATION_NS],
      ENVIRONMENT_VARIABLES.supportedLanguages,
    ),
    t: i18n.getFixedT(i18n.language, [FORM_RENDERER_NS, SERVER_MESSAGES_NS, REGULATION_NS]),
    language: i18n.language,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [i18n, i18n.language]);

  const handleSubmit = useCallback((submission: FormSubmission) => {
    dispatch(
      createApplicationRequest({
        serviceId: params.processDefinitionKey,
        data: submission.data,
      }),
    );
  }, [dispatch, params.processDefinitionKey]);

  const handleDirtyChange = useCallback((status?: boolean) => {
    setFormDirty(!!status);
  }, []);

  const handleCustomEvent = useCallback((data: { type: string, data: FormSubmission; }) => {
    const { type, data: formData } = data as {
      type: string,
      data: FormSubmission<{
        [NAVIGATION_CODE]: string,
        componentKey: string,
        pathname: string
      }>
    };
    if (type === FORMIO_EVENT.NAVIGATION && formData.data[NAVIGATION_PATH]) {
      navigate(prepareNavigationPath(formData, formData.data[NAVIGATION_PATH]));
    }
  }, [navigate]);

  useEffect(() => {
    dispatch(getProcessDefinitionFormRequest(params.processDefinitionKey));
    return () => {
      dispatch(getProcessDefinitionFormClean());
    };
  }, [dispatch, params.processDefinitionKey]);

  useEffect(() => {
    if (validationErrors.length > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [validationErrors]);

  const prepareFormValidationErrors = useMemo(() => {
    return validationErrors.map(
      (validationError) => {
        if (validationError.details) {
          return { ...validationError, message: getLocalizedMessage(validationError.details, i18n, form) };
        }
        return validationError;
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, i18n.language, validationErrors]);

  const MemoForm = useMemo(
    () => (
      <Form
        components={preparedComponents}
        onSubmit={handleSubmit}
        validationErrors={prepareFormValidationErrors}
        language={i18n.language}
        i18n={formI18n}
        validationMessagesProps={validationMessagesProps}
        evalContext={formEvalContext}
        submissionData={isEmpty(queryData.data) ? formSubmission : queryData}
        onDirtyChange={handleDirtyChange}
        blackList={ENVIRONMENT_VARIABLES.emailBlacklist || []}
        fileMaxSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxFileSize}
        fileMaxTotalSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxTotalFileSize}
        componentsTransformer={componentsTransformer}
        onCustomEvent={handleCustomEvent}
      />
    ),
    [
      componentsTransformer,
      preparedComponents,
      formEvalContext,
      formSubmission,
      handleCustomEvent,
      handleDirtyChange,
      handleSubmit,
      i18n.language,
      prepareFormValidationErrors,
      queryData,
      formI18n,
    ],
  );

  return (
    <StandardLayout
      title={(form?.title || '') && t(`${REGULATION_NS}:${form?.title}`)}
      titleVariant="h2"
      isLoading={isLoading}
      error={error || formError}
      backLink={{
        path: ROUTES.PROCESS_INSTANCE_LIST,
        title: t('startForm.backLinkCaption'),
        RouterNavLink,
      }}
    >
      <RouterPrompt
        enabled={isFormDirty}
        baseName=""
        okText={t('components:routerPrompt.okText')}
        cancelText={t('components:routerPrompt.cancelText')}
        text={t('components:routerPrompt.text')}
        title={t('components:routerPrompt.title')}
      />
      <Grid container>
        <Grid item xs={12} tabletL={8}>
          <Box mb={4}>
            <FlashMessage
              status="info"
              message={t('domains:form.messages.mandatoryFields')}
              iconsComponent={FlashMessageIcon}
            />
          </Box>
        </Grid>
      </Grid>
      <Grid container>
        <Grid item xs={12}>
          {MemoForm}
        </Grid>
      </Grid>
    </StandardLayout>
  );
}
