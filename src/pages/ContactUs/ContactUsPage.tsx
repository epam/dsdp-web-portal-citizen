import React, { useCallback, useEffect } from 'react';
import PublicPage from 'components/Layouts/Public/PublicPage';
import { ROUTES } from 'constants/routes';
import { useTranslation } from 'react-i18next';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';
import Typography from '#web-components/components/Typography';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import {
  submitContactUsRequest, getContactUsContentRequest, selectPageHeading, selectConsentText, selectSubmitFieldErrors,
} from 'store/contactUs';
import { selectCurrentUserAuthenticated, selectCurrentUserInfo } from 'store/currentUser';
import { getSettingsRequest, getSettingsClean, selectChannelEmail } from 'store/settings';
import { ContactUsFormFields } from './types';
import ContactUsPageBody from './components/ContactUsPageBody';
import { CurrentUser } from '../../types/user';

const FORM_FIELD_NAMES = new Set<keyof ContactUsFormFields>(
  ['fullName', 'email', 'applicationDescription', 'consent'],
);

const ContactUsPage = () => {
  const [params] = useSearchParams();
  const isSuccess = params.get('status') === 'success';
  const requestId = params.get('requestId');
  const userInfo = useSelector(selectCurrentUserInfo);
  const isAuthenticated = useSelector(selectCurrentUserAuthenticated);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const pageHeading = useSelector(selectPageHeading);
  const consentText = useSelector(selectConsentText);
  const submitFieldErrors = useSelector(selectSubmitFieldErrors);
  const settingsEmail = useSelector(selectChannelEmail);
  const { t, i18n } = useTranslation(['components', 'errors']);
  const {
    control,
    handleSubmit,
    trigger,
    setValue,
    setError,
    formState: { isSubmitting, dirtyFields },
  } = useForm<ContactUsFormFields>({
    mode: 'onTouched',
    defaultValues: {
      fullName: '', email: '', applicationDescription: '', consent: false,
    },
  });

  const handleBackHomeLinkClick = useCallback((): void => {
    navigate(ROUTES.HOME);
  }, [navigate]);

  const getFullName = useCallback((user: CurrentUser) => {
    const patronymic = user.patronymic ? ` ${user.patronymic}` : '';
    if (user.fullName) return `${user.fullName}${patronymic}`;
    if (user.family_name && user.given_name) {
      return `${user.family_name} ${user.given_name}${patronymic}`;
    }
    return '';
  }, []);

  const onSubmit = useCallback(async (data: ContactUsFormFields) => {
    let captchaToken: string | undefined;
    if (!isAuthenticated) {
      const { siteKey } = SETTINGS_VARIABLES;
      if (siteKey) {
        await new Promise<void>((resolve, reject) => {
          const start = Date.now();
          const poll = () => {
            if (typeof grecaptcha !== 'undefined') { resolve(); return; }
            if (Date.now() - start > 10000) { reject(new Error('reCAPTCHA not loaded')); return; }
            setTimeout(poll, 100);
          };
          poll();
        });
        await new Promise<void>((resolve) => { grecaptcha.ready(resolve); });
        captchaToken = await grecaptcha.execute(siteKey, { action: 'contact_us_submit' });
      }
    }

    dispatch(submitContactUsRequest({
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      // whitespace-only is sent as empty; anything with real content is sent untouched
      applicationDescription: (data.applicationDescription ?? '').trim()
        ? data.applicationDescription
        : '',
      consent: data.consent,
      ...(!isAuthenticated ? { captchaToken: captchaToken ?? '' } : {}),
    }));
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    dispatch(getContactUsContentRequest());
  }, [dispatch, i18n.language]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    dispatch(getSettingsRequest());
    return () => {
      dispatch(getSettingsClean());
    };
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (userInfo) {
      const fullName = getFullName(userInfo);
      setValue('fullName', fullName);
      if (!dirtyFields.email) {
        setValue('email', settingsEmail?.address ?? userInfo.email ?? '');
      }
    }
  }, [userInfo, settingsEmail, setValue, getFullName, dirtyFields.email]);

  useEffect(() => {
    if (!submitFieldErrors) return;
    submitFieldErrors.forEach(({ field, messageKey, messageParameters }) => {
      if (FORM_FIELD_NAMES.has(field as keyof ContactUsFormFields)) {
        setError(field as keyof ContactUsFormFields, {
          type: 'server',
          message: t(
            `components:contactUs.validation.serverErrors.${messageKey}`,
            messageParameters ?? undefined,
          ),
        });
      }
    });
  }, [submitFieldErrors, setError, t]);

  return (
    <PublicPage isLoading={false} showGradientBackground>
      <EntityBreadcrumbs
        items={[
          { label: t('breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('breadcrumbs.contactUs') },
        ]}
      />

      <Typography variant="h2Landing">{pageHeading || t('breadcrumbs.contactUs')}</Typography>

      <ContactUsPageBody
        onSubmit={onSubmit}
        control={control}
        handleSubmit={handleSubmit}
        trigger={trigger}
        isSubmitting={isSubmitting}
        consentText={consentText}
        isSuccess={isSuccess}
        requestId={requestId}
        handleBackHomeLinkClick={handleBackHomeLinkClick}
      />
    </PublicPage>
  );
};

export default ContactUsPage;
