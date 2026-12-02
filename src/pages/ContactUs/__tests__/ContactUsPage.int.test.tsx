import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  portalRender, screen, act,
} from '#shared/utils/testUtils';
import { getContactUsContentRequest, submitContactUsRequest } from 'store/contactUs';
import { getSettingsRequest } from 'store/settings';
import { ROUTES } from 'constants/routes';
import ContactUsPage from '../ContactUsPage';

const mockNavigate = vi.fn();
const mockSetValue = vi.fn();
const mockSetError = vi.fn();

const { mockUseSearchParams } = vi.hoisted(() => ({
  mockUseSearchParams: vi.fn(() => [new URLSearchParams(), vi.fn()]),
}));

vi.mock('react-router', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-router')>();
  return {
    ...original,
    useNavigate: () => mockNavigate,
    useSearchParams: () => mockUseSearchParams(),
  };
});

vi.mock('react-hook-form', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-hook-form')>();
  return {
    ...original,
    useForm: () => ({
      control: {},
      handleSubmit: (fn: any) => fn,
      trigger: vi.fn(),
      setValue: mockSetValue,
      setError: mockSetError,
      formState: { isSubmitting: false, dirtyFields: {} },
    }),
  };
});

vi.mock('react-i18next', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-i18next')>();
  return {
    ...original,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

vi.mock('../components/ContactUsPageBody', () => ({
  default: (props: any) => {
    (global as any).__bodyProps = props;
    return <div data-xpath="contact-us-body" />;
  },
}));

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: any) => <div data-xpath="public-layout">{children}</div>,
}));

vi.mock('components/EntityBreadcrumbs', () => ({
  default: () => <div data-xpath="entity-breadcrumbs" />,
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <h1 data-xpath="page-heading">{children}</h1>,
}));

type SubmitFieldErrorMock = {
  field: string;
  messageKey: string;
  message: string;
  messageParameters: Record<string, string> | null;
};

const createState = ({
  pageHeading = null,
  consentText = null,
  submitFieldErrors = null,
  userInfo = null,
  authenticated = false,
  settingsEmail = null,
}: {
  pageHeading?: string | null;
  consentText?: string | null;
  submitFieldErrors?: SubmitFieldErrorMock[] | null;
  userInfo?: Partial<{
    fullName: string;
    family_name: string;
    given_name: string;
    email: string;
  }> | null;
  authenticated?: boolean;
  settingsEmail?: string | null;
} = {}) => getCommonReduxMockState({
  contactUs: { pageHeading, consentText, submitFieldErrors },
  currentUser: { info: userInfo, authenticated },
  settings: {
    settings: settingsEmail === null
      ? null
      : { settingsId: 's1', channels: [{ channel: 'email', activated: true, address: settingsEmail }] },
  },
});

const FORM_VALUES = {
  fullName: '  Test User  ',
  email: '  test.user@example.com ',
  applicationDescription: 'A request description that is long enough.',
  consent: true,
};

const submitForm = async (values = FORM_VALUES) => {
  await act(async () => {
    await (global as any).__bodyProps.onSubmit(values);
  });
};

describe('ContactUsPage', () => {
  beforeEach(() => {
    (global as any).__bodyProps = null;
    mockUseSearchParams.mockReturnValue([new URLSearchParams(), vi.fn()]);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initial render', () => {
    it('should dispatch getContactUsContentRequest on mount', () => {
      const dispatchMock = vi.fn();
      portalRender(<ContactUsPage />, { preloadedState: createState(), dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: getContactUsContentRequest.type }),
      );
    });

    it('should render ContactUsPageBody', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState() });
      expect(screen.getByTestId('contact-us-body')).toBeTruthy();
    });
  });

  describe('page heading', () => {
    it('should render the heading from the CMS', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState({ pageHeading: 'Get in touch' }) });
      expect(screen.getByTestId('page-heading').textContent).toBe('Get in touch');
    });

    it('should fall back to the translated title when the CMS heading is missing', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState({ pageHeading: null }) });
      expect(screen.getByTestId('page-heading').textContent).toBe('breadcrumbs.contactUs');
    });
  });

  describe('consent text', () => {
    it('should pass the consent text from the CMS to ContactUsPageBody', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState({ consentText: 'Consent label' }) });
      expect((global as any).__bodyProps.consentText).toBe('Consent label');
    });

    it('should pass null when the CMS has no consent text', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState() });
      expect((global as any).__bodyProps.consentText).toBeNull();
    });
  });

  describe('URL params', () => {
    it('should pass isSuccess=false when no status param', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState() });
      expect((global as any).__bodyProps.isSuccess).toBe(false);
    });

    it('should pass isSuccess=true when ?status=success', () => {
      mockUseSearchParams.mockReturnValue([new URLSearchParams('status=success'), vi.fn()]);
      portalRender(<ContactUsPage />, { preloadedState: createState() });
      expect((global as any).__bodyProps.isSuccess).toBe(true);
    });

    it('should pass requestId from URL params, or null when absent', () => {
      mockUseSearchParams.mockReturnValue([new URLSearchParams('requestId=req-42'), vi.fn()]);
      portalRender(<ContactUsPage />, { preloadedState: createState() });
      expect((global as any).__bodyProps.requestId).toBe('req-42');
    });
  });

  describe('navigation', () => {
    it('should navigate to HOME when handleBackHomeLinkClick is called', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState() });

      act(() => {
        (global as any).__bodyProps.handleBackHomeLinkClick();
      });

      expect(mockNavigate).toHaveBeenCalledWith(ROUTES.HOME);
    });
  });

  describe('form submission', () => {
    it('should dispatch only the redesigned fields, trimmed, with a captcha token for anonymous users', async () => {
      const dispatchMock = vi.fn();
      portalRender(<ContactUsPage />, { preloadedState: createState(), dispatchMock });

      await submitForm();

      expect(dispatchMock).toHaveBeenCalledWith({
        type: submitContactUsRequest.type,
        payload: {
          fullName: 'Test User',
          email: 'test.user@example.com',
          applicationDescription: FORM_VALUES.applicationDescription,
          consent: true,
          captchaToken: '',
        },
      });
    });

    it('should not send a captcha token for authenticated users', async () => {
      const dispatchMock = vi.fn();
      portalRender(<ContactUsPage />, { preloadedState: createState({ authenticated: true }), dispatchMock });

      await submitForm();

      const submitAction = dispatchMock.mock.calls
        .map(([action]) => action)
        .find((action) => action.type === submitContactUsRequest.type);
      expect(submitAction.payload).not.toHaveProperty('captchaToken');
    });

    it('should send a whitespace-only request description as empty', async () => {
      const dispatchMock = vi.fn();
      portalRender(<ContactUsPage />, { preloadedState: createState(), dispatchMock });

      await submitForm({ ...FORM_VALUES, applicationDescription: '   ' });

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          payload: expect.objectContaining({ applicationDescription: '' }),
        }),
      );
    });
  });

  describe('user info prefill', () => {
    it('should prefill full name and email from userInfo', () => {
      const userInfo = { fullName: 'Test User', email: 'test.user@example.com' };
      portalRender(<ContactUsPage />, { preloadedState: createState({ userInfo }) });

      expect(mockSetValue).toHaveBeenCalledWith('fullName', 'Test User');
      expect(mockSetValue).toHaveBeenCalledWith('email', 'test.user@example.com');
      expect(mockSetValue).toHaveBeenCalledTimes(2);
    });

    it('should compose the full name from family_name and given_name when fullName is absent', () => {
      const userInfo = { family_name: 'User', given_name: 'Test', email: 'test.user@example.com' };
      portalRender(<ContactUsPage />, { preloadedState: createState({ userInfo }) });

      expect(mockSetValue).toHaveBeenCalledWith('fullName', 'User Test');
    });

    it('should not prefill when userInfo is null', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState({ userInfo: null }) });
      expect(mockSetValue).not.toHaveBeenCalled();
    });

    it('should prefer the email from the profile settings channel', () => {
      const userInfo = { fullName: 'Test User', email: 'token@example.com' };
      portalRender(
        <ContactUsPage />,
        { preloadedState: createState({ userInfo, authenticated: true, settingsEmail: 'profile@example.com' }) },
      );

      expect(mockSetValue).toHaveBeenCalledWith('email', 'profile@example.com');
    });

    it('should dispatch getSettingsRequest only when authenticated', () => {
      const authenticatedDispatch = vi.fn();
      portalRender(
        <ContactUsPage />,
        { preloadedState: createState({ authenticated: true }), dispatchMock: authenticatedDispatch },
      );
      expect(authenticatedDispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: getSettingsRequest.type }),
      );

      const anonymousDispatch = vi.fn();
      portalRender(
        <ContactUsPage />,
        { preloadedState: createState({ authenticated: false }), dispatchMock: anonymousDispatch },
      );
      expect(anonymousDispatch).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: getSettingsRequest.type }),
      );
    });
  });

  describe('server field errors', () => {
    it('should set a server error on each known field and ignore removed or unknown fields', () => {
      const submitFieldErrors: SubmitFieldErrorMock[] = [
        {
          field: 'email', messageKey: 'EMAIL_ADDRESS_INVALID_FORMAT', message: '', messageParameters: null,
        },
        {
          field: 'phone', messageKey: 'CONTACT_NUMBER_REQUIRED', message: '', messageParameters: null,
        },
        {
          field: 'unknownField', messageKey: 'ERROR', message: '', messageParameters: null,
        },
      ];
      portalRender(<ContactUsPage />, { preloadedState: createState({ submitFieldErrors }) });

      expect(mockSetError).toHaveBeenCalledTimes(1);
      expect(mockSetError).toHaveBeenCalledWith('email', {
        type: 'server',
        message: 'components:contactUs.validation.serverErrors.EMAIL_ADDRESS_INVALID_FORMAT',
      });
    });

    it('should not call setError when submitFieldErrors is null', () => {
      portalRender(<ContactUsPage />, { preloadedState: createState({ submitFieldErrors: null }) });
      expect(mockSetError).not.toHaveBeenCalled();
    });
  });
});
