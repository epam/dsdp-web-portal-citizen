import React, {
  useCallback, useMemo, forwardRef, ForwardedRef, useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { NavLink as RouterNavLink, useNavigate } from 'react-router';
import StandardLayout from 'components/Layouts/Standard';
import { ROUTES } from 'constants/routes';
import { selectCurrentUserInfo } from 'store/currentUser';
import { FormEvalContext } from 'types/form';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import { FORMIO_EVENT, FormComponent, FormSubmission } from '#web-components/components/Form/types';
import { Formio } from '#web-components/exports/formio';
import Form, { FormioModule } from '#web-components/components/Form';
import { assignMultipleRefs } from '#web-components/utils/common';
import { prepareNavigationPath } from '#web-components/utils';
import { ErrorInfo } from '#shared/types/common';
import { getEvalContext, getResourceBundlesFromNamespaces } from '#shared/utils/common';
import { FORM_RENDERER_NS, REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import Grid from '#web-components/components/Grid';

Formio.use(FormioModule);
Formio.setBaseUrl(ENVIRONMENT_VARIABLES?.apiUrl || window.location.origin);

type FormLayoutProps = {
  title: string,
  isLoading: boolean,
  components: FormComponent[],
  error?: ErrorInfo,
  backLinkTitle?: string,
};

function FormLayout(props: FormLayoutProps, forwardedRef: ForwardedRef<Formio>) {
  const {
    title, isLoading, error, components, backLinkTitle,
  } = props;
  const formRef = useRef<Formio>();
  const { t, i18n } = useTranslation('pages');
  const navigate = useNavigate();
  const userInfo = useSelector(selectCurrentUserInfo);

  const [i18nBundleVersion, setI18nBundleVersion] = React.useState(0);
  React.useEffect(() => {
    const handler = () => setI18nBundleVersion((v) => v + 1);
    i18n.on('added', handler);
    return () => { i18n.off('added', handler); };
  }, [i18n]);

  const formI18n = useMemo(() => ({
    bundle: getResourceBundlesFromNamespaces(
      i18n,
      [FORM_RENDERER_NS, REGULATION_NS],
      ENVIRONMENT_VARIABLES.supportedLanguages,
    ),
    t: i18n.getFixedT(i18n.language, [FORM_RENDERER_NS, SERVER_MESSAGES_NS, REGULATION_NS]),
    language: i18n.language,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [i18n, i18n.language, i18nBundleVersion]);

  const formEvalContext = useMemo(() => getEvalContext<FormEvalContext>(
    ENVIRONMENT_VARIABLES.language,
    ENVIRONMENT_VARIABLES.supportedLanguages,
    {
      formVariables: null,
      currentUser: userInfo,
    },
  ), [userInfo]);

  const handleCustomEvent = useCallback((data: { type: string, data: FormSubmission }) => {
    const { type, data: formData } = data as {
      type: string,
      data: FormSubmission<{
        [NAVIGATION_CODE]: string,
        componentKey: string,
        pathname: string
      }>
    };
    if (type === FORMIO_EVENT.NAVIGATION) {
      if (formData.data[NAVIGATION_CODE]) {
        navigate(prepareNavigationPath(
          formData,
          formData.data[NAVIGATION_CODE],
          `${formData.data.componentKey}[0]`,
        ));
      }
      if (formData.data[NAVIGATION_PATH]) {
        navigate(prepareNavigationPath(formData, formData.data[NAVIGATION_PATH]));
      }
    }
  }, [navigate]);

  const MemoForm = useMemo(() => {
    return (
      <Form
        formRef={(node) => assignMultipleRefs(node, formRef, forwardedRef)}
        components={components}
        onSubmit={() => null}
        onCustomEvent={handleCustomEvent}
        language={i18n.language}
        blackList={ENVIRONMENT_VARIABLES.emailBlacklist || []}
        fileMaxSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxFileSize}
        fileMaxTotalSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxTotalFileSize}
        i18n={formI18n}
        evalContext={formEvalContext}
      />
    );
  }, [components, formEvalContext, formI18n, forwardedRef, handleCustomEvent, i18n.language]);

  return (
    <StandardLayout
      title={title}
      titleVariant="h2"
      isLoading={isLoading}
      backLink={{
        path: ROUTES.CARD_LIST,
        title: backLinkTitle ?? t('cardList.title'),
        RouterNavLink,
      }}
      error={error}
    >
      <Grid container>
        <Grid item xs={12}>
          {MemoForm}
        </Grid>
      </Grid>
    </StandardLayout>
  );
}

export default forwardRef(FormLayout);
