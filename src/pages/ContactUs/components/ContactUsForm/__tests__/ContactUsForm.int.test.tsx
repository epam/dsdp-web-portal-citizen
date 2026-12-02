import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { useForm } from 'react-hook-form';
import {
  render, screen, fireEvent, waitFor,
} from '#shared/utils/testUtils';
import { ContactUsFormFields } from '../../../types';
import { APPLICATION_DESCRIPTION_MAX_LENGTH } from '../../../constants/rules';
import ContactUsForm from '../ContactUsForm';

vi.mock('react-i18next', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-i18next')>();
  return {
    ...original,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

vi.mock('#web-components/components/FormControls/Input', () => ({
  default: ({
    label, name, value, onChange, onBlur, error, description,
  }: any) => (
    <div>
      <label htmlFor={`input-${name}`}>{label}</label>
      <input
        id={`input-${name}`}
        data-xpath={`input-${name}`}
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
      />
      {description && <span data-xpath={`description-${name}`}>{description}</span>}
      {error && <span data-xpath={`error-${name}`}>{error.message}</span>}
    </div>
  ),
}));

vi.mock('#web-components/components/FormControls/Checkbox', () => ({
  default: ({ id, value, onChange }: any) => (
    <input
      type="checkbox"
      id={id}
      data-xpath={`checkbox-${id}`}
      checked={value ?? false}
      onChange={(e) => onChange(e.target.checked)}
    />
  ),
}));

vi.mock('#web-components/components/Button', () => ({
  default: ({ children, type, disabled }: any) => (
    <button type={type ?? 'button'} disabled={disabled} data-xpath="submit-button">
      {children}
    </button>
  ),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children, component: Tag = 'span' }: any) => <Tag>{children}</Tag>,
}));

vi.mock('#web-components/components/FieldError', () => ({
  default: ({ error }: any) => <span data-xpath="field-error">{error?.message}</span>,
}));

vi.mock('#web-components/components/Icons', () => ({
  InfoIcon2: () => <span data-xpath="info-icon" />,
}));

const VALID_VALUES = {
  fullName: 'Test User',
  email: 'test.user@example.com',
  applicationDescription: 'A request description that is long enough.',
};

function ContactUsFormWrapper({
  isSubmitting = false,
  consentText = null,
  onSubmit = vi.fn(),
}: {
  isSubmitting?: boolean;
  consentText?: string | null;
  onSubmit?: (data: ContactUsFormFields) => void;
}) {
  const { control, handleSubmit, trigger } = useForm<ContactUsFormFields>({
    mode: 'onTouched',
    defaultValues: {
      fullName: '', email: '', applicationDescription: '', consent: false,
    },
  });
  return (
    <ContactUsForm
      onSubmit={onSubmit}
      control={control}
      handleSubmit={handleSubmit}
      trigger={trigger}
      isSubmitting={isSubmitting}
      consentText={consentText}
    />
  );
}

const getSubmitButton = () => screen.getByTestId('submit-button');

const typeInto = (name: keyof ContactUsFormFields, value: string) => {
  fireEvent.change(screen.getByTestId(`input-${name}`), { target: { value } });
};

const fillValidValues = () => {
  typeInto('fullName', VALID_VALUES.fullName);
  typeInto('email', VALID_VALUES.email);
  typeInto('applicationDescription', VALID_VALUES.applicationDescription);
};

const acceptTerms = () => fireEvent.click(screen.getByTestId('checkbox-consent'));

describe('ContactUsForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fields', () => {
    it('should render exactly the full name, email and request description inputs', () => {
      render(<ContactUsFormWrapper />);
      const inputs = screen.getAllByRole('textbox').map((input) => input.getAttribute('data-xpath'));
      expect(inputs).toEqual(['input-fullName', 'input-email', 'input-applicationDescription']);
    });

    it('should render the terms checkbox with the consent text from the CMS', () => {
      render(<ContactUsFormWrapper consentText="I agree to the processing of my request." />);
      expect(screen.getByTestId('checkbox-consent')).not.toBeChecked();
      expect(screen.getByText('I agree to the processing of my request.')).toBeTruthy();
    });

    it('should fall back to the translated consent label when the CMS text is missing', () => {
      render(<ContactUsFormWrapper consentText={null} />);
      expect(screen.getByText('contactUs.acceptTerms')).toBeTruthy();
    });

    it('should show the character counter for the request description', () => {
      render(<ContactUsFormWrapper />);
      expect(screen.getByTestId('description-applicationDescription').textContent)
        .toBe(`0/${APPLICATION_DESCRIPTION_MAX_LENGTH} contactUs.symbols`);

      typeInto('applicationDescription', 'abcde');
      expect(screen.getByTestId('description-applicationDescription').textContent)
        .toBe(`5/${APPLICATION_DESCRIPTION_MAX_LENGTH} contactUs.symbols`);
    });
  });

  describe('submit button state', () => {
    it('should be disabled until the terms checkbox is checked', () => {
      render(<ContactUsFormWrapper />);
      expect(getSubmitButton()).toBeDisabled();

      acceptTerms();
      expect(getSubmitButton()).not.toBeDisabled();

      acceptTerms();
      expect(getSubmitButton()).toBeDisabled();
    });

    it('should be disabled while submitting, even with the terms accepted', () => {
      render(<ContactUsFormWrapper isSubmitting />);
      acceptTerms();
      expect(getSubmitButton()).toBeDisabled();
    });
  });

  describe('validation', () => {
    it('should show required errors for all fields and not submit an empty form', async () => {
      const onSubmit = vi.fn();
      render(<ContactUsFormWrapper onSubmit={onSubmit} />);
      acceptTerms();
      fireEvent.click(getSubmitButton());

      await waitFor(() => {
        expect(screen.getByTestId('error-fullName').textContent).toBe('contactUs.validation.fullNameRequired');
      });
      expect(screen.getByTestId('error-email').textContent).toBe('contactUs.validation.emailRequired');
      expect(screen.getByTestId('error-applicationDescription').textContent).toBe('contactUs.validation.required');
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('should treat a whitespace-only full name as empty', async () => {
      render(<ContactUsFormWrapper />);
      typeInto('fullName', '   ');
      fireEvent.blur(screen.getByTestId('input-fullName'));

      await waitFor(() => {
        expect(screen.getByTestId('error-fullName').textContent).toBe('contactUs.validation.fullNameRequired');
      });
    });

    it('should show a format error for an invalid email on blur', async () => {
      render(<ContactUsFormWrapper />);
      typeInto('email', 'not-an-email');
      fireEvent.blur(screen.getByTestId('input-email'));

      await waitFor(() => {
        expect(screen.getByTestId('error-email').textContent).toBe('contactUs.validation.emailInvalidFormat');
      });
    });

    it('should reject a request description longer than the maximum', async () => {
      const onSubmit = vi.fn();
      render(<ContactUsFormWrapper onSubmit={onSubmit} />);
      fillValidValues();
      typeInto('applicationDescription', 'a'.repeat(APPLICATION_DESCRIPTION_MAX_LENGTH + 1));
      acceptTerms();
      fireEvent.click(getSubmitButton());

      await waitFor(() => {
        expect(screen.getByTestId('error-applicationDescription').textContent)
          .toBe('contactUs.validation.inquiryTextMaxError');
      });
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('submission', () => {
    it('should call onSubmit with the form values when everything is valid', async () => {
      const onSubmit = vi.fn();
      render(<ContactUsFormWrapper onSubmit={onSubmit} />);
      fillValidValues();
      acceptTerms();
      fireEvent.click(getSubmitButton());

      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
      expect(onSubmit.mock.calls[0][0]).toEqual({ ...VALID_VALUES, consent: true });
      expect(screen.queryByTestId('field-error')).toBeNull();
    });
  });
});
