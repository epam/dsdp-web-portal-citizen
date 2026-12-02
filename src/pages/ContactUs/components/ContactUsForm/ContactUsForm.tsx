import React, {
  FC, useEffect, useMemo, useRef,
} from 'react';
import {
  useController, useFormState, Control, UseFormHandleSubmit, UseFormTrigger,
} from 'react-hook-form';
import { Box } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import Input from '#web-components/components/FormControls/Input';
import { EMAIL_PATTERN } from '#shared/constants/formControls';
import FieldError from '#web-components/components/FieldError';
import Button from '#web-components/components/Button';
import Link from '#web-components/components/Link';
import Checkbox from '#web-components/components/FormControls/Checkbox';
import { Trans, useTranslation } from 'react-i18next';
import { InfoIcon2 } from '#web-components/components/Icons';
import {
  APPLICATION_DESCRIPTION_MAX_LENGTH,
  APPLICATION_DESCRIPTION_MIN_LENGTH,
  EMAIL_MAX_LENGTH,
  FULL_NAME_MAX_LENGTH,
  FULL_NAME_MIN_LENGTH,
} from '../../constants/rules';
import { useStyles } from './ContactUsForm.styles';
import { ContactUsFormFields } from '../../types';

const GOOGLE_PRIVACY_URL = 'https://policies.google.com/privacy';
const GOOGLE_TERMS_URL = 'https://policies.google.com/terms';

function containsForbiddenCharacters(value: string): boolean {
  if (typeof value !== 'string') return false;
  // NULL and non-printable control characters (TAB \x09, LF \x0A, CR \x0D are allowed)
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value)) return true;
  // Lone CR not part of a CRLF sequence
  if (/\r(?!\n)/.test(value)) return true;
  // Lone UTF-16 surrogates (invalid UTF-8 when encoded)
  const withoutValidPairs = value.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
  return /[\uD800-\uDFFF]/.test(withoutValidPairs);
}

export type ContactUsFormProps = {
  onSubmit: (data: ContactUsFormFields) => void;
  control: Control<ContactUsFormFields>;
  handleSubmit: UseFormHandleSubmit<ContactUsFormFields>;
  trigger: UseFormTrigger<ContactUsFormFields>;
  isSubmitting: boolean;
  consentText: string | null;
};

const ContactUsForm: FC<ContactUsFormProps> = ({
  onSubmit,
  control,
  handleSubmit,
  trigger,
  isSubmitting,
  consentText,
}: Readonly<ContactUsFormProps>) => {
  const classes = useStyles();
  const { t, i18n } = useTranslation(['components', 'errors']);
  const { errors } = useFormState({ control });

  const previousLanguageRef = useRef(i18n.language);
  useEffect(() => {
    if (previousLanguageRef.current === i18n.language) return;
    previousLanguageRef.current = i18n.language;
    const fieldsWithErrors = Object.keys(errors) as (keyof ContactUsFormFields)[];
    if (fieldsWithErrors.length > 0) {
      trigger(fieldsWithErrors);
    }
  }, [i18n.language, errors, trigger]);

  const fullNameRules = useMemo(() => ({
    validate: (value: unknown) => {
      const name = typeof value === 'string' ? value.trim() : '';
      if (!name) return t('contactUs.validation.fullNameRequired') as string;
      if (containsForbiddenCharacters(name)) return t('contactUs.validation.fullNameInvalidFormat') as string;
      if (name.length < FULL_NAME_MIN_LENGTH) return t('contactUs.validation.fullNameMinLength') as string;
      if (name.length > FULL_NAME_MAX_LENGTH) return t('contactUs.validation.fullNameMaxLength') as string;
      return true;
    },
  }), [t]);

  const { field: fullNameField, fieldState: fullNameFieldState } = useController({
    name: 'fullName',
    control,
    rules: fullNameRules,
  });

  const emailRules = useMemo(() => ({
    validate: (value: unknown) => {
      const email = typeof value === 'string' ? value.trim() : '';
      if (!email) return t('contactUs.validation.emailRequired') as string;
      if (containsForbiddenCharacters(email)) return t('contactUs.validation.emailInvalidFormat') as string;
      if (email.length > EMAIL_MAX_LENGTH) return t('contactUs.validation.emailMaxLength') as string;
      if (!EMAIL_PATTERN.test(email)) return t('contactUs.validation.emailInvalidFormat') as string;
      return true;
    },
  }), [t]);

  const { field: emailField, fieldState: emailFieldState } = useController({
    name: 'email',
    control,
    rules: emailRules,
  });

  const applicationDescriptionRules = useMemo(() => ({
    validate: (value: unknown) => {
      const text = typeof value === 'string' ? value : '';
      if (containsForbiddenCharacters(text)) {
        return t('contactUs.validation.formatValidationError', { field: t('contactUs.inquiryText') }) as string;
      }
      // a whitespace-only value counts as empty, so the max/min rules must not apply to it
      if (!text.trim()) {
        return t('contactUs.validation.required', { field: t('contactUs.inquiryText') }) as string;
      }
      if (text.length > APPLICATION_DESCRIPTION_MAX_LENGTH) {
        return t('contactUs.validation.inquiryTextMaxError') as string;
      }
      if (text.length < APPLICATION_DESCRIPTION_MIN_LENGTH) {
        return t('contactUs.validation.inquiryTextMinError') as string;
      }
      return true;
    },
  }), [t]);

  const { field: applicationDescriptionField, fieldState: applicationDescriptionFieldState } = useController({
    name: 'applicationDescription',
    control,
    rules: applicationDescriptionRules,
  });

  const consentRules = useMemo(() => ({
    validate: (value: unknown) => (value as boolean)
      || (t('components:contactUs.validation.consentRequired') as string),
  }), [t]);

  const { field: consentField, fieldState: consentFieldState } = useController({
    name: 'consent',
    control,
    rules: consentRules,
  });

  const applicationDescriptionHint = useMemo(() => {
    const { length } = String(applicationDescriptionField.value ?? '');
    return `${length}/${APPLICATION_DESCRIPTION_MAX_LENGTH} ${t('contactUs.symbols')}`;
  }, [applicationDescriptionField.value, t]);

  return (
    <form className={classes.container} onSubmit={handleSubmit(onSubmit)} noValidate>
      <Box className={classes.field}>
        <Input
          className={classes.input}
          label={t('contactUs.fullName')}
          name={fullNameField.name}
          value={fullNameField.value ?? ''}
          onChange={fullNameField.onChange}
          onBlur={fullNameField.onBlur}
          placeholder={t('contactUs.fullNamePlaceholder')}
          error={fullNameFieldState.error}
          required
        />
      </Box>
      <Box className={classes.field}>
        <Input
          className={classes.input}
          label={t('contactUs.email')}
          name={emailField.name}
          value={emailField.value ?? ''}
          onChange={emailField.onChange}
          onBlur={emailField.onBlur}
          placeholder={t('contactUs.emailPlaceholder')}
          error={emailFieldState.error}
          required
        />
      </Box>
      <Box className={classes.field}>
        <Input
          className={classes.input}
          label={t('contactUs.inquiryText')}
          name={applicationDescriptionField.name}
          value={applicationDescriptionField.value ?? ''}
          onChange={applicationDescriptionField.onChange}
          onBlur={applicationDescriptionField.onBlur}
          placeholder={t('contactUs.inquiryTextPlaceholder')}
          description={applicationDescriptionHint}
          descriptionTextVariant="textSmallCompact"
          descriptionIcon={<InfoIcon2 />}
          textArea={{ rows: 3, autoExpand: true, maxRows: 6 }}
          error={applicationDescriptionFieldState.error}
          required
        />
      </Box>

      <Box>
        <Box display="flex" alignItems="center">
          <Box mr={-1}>
            <Checkbox
              id="consent"
              classes={{ root: classes.termsCheckbox }}
              value={consentField.value ?? false}
              onChange={consentField.onChange}
              hideLabel
            />
          </Box>
          <Typography variant="textRegular" component="span">
            {consentText || t('contactUs.acceptTerms')}
          </Typography>
        </Box>
        {consentFieldState.error && <FieldError error={consentFieldState.error} />}
      </Box>

      <Button
        type="submit"
        size="large"
        disabled={isSubmitting || !consentField.value}
        className={classes.submitBtn}
        data-disable-in-preview
      >
        {t('contactUs.sendApplication')}
      </Button>
      {/* Google allows hiding the reCAPTCHA badge only when this notice is shown in the form */}
      <Typography variant="textTiny" color="subtle" className={classes.recaptchaNotice}>
        <Trans
          i18nKey="contactUs.recaptchaNotice"
          ns="components"
          components={{
            privacy: (
              <Link to={GOOGLE_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className={classes.recaptchaLink}>
                {null}
              </Link>
            ),
            terms: (
              <Link to={GOOGLE_TERMS_URL} target="_blank" rel="noopener noreferrer" className={classes.recaptchaLink}>
                {null}
              </Link>
            ),
          }}
        />
      </Typography>
    </form>
  );
};

export default ContactUsForm;
