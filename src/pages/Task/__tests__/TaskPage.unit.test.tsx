import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import {
  selectUserTaskForm,
  selectSignUserTaskValidationErrors,
  selectFormVariables,
} from 'store/userTask';
import {
  selectSubmitApplicationStepValidationErrors,
  selectCurrentStep,
} from 'store/applications';
import { ApplicationStepType } from 'api/serviceManagement/types';
import { ROUTES, TAB_ROUTES } from 'constants/routes';
import {
  render, screen, act, fireEvent,
} from '#shared/utils/testUtils';
import { PaymentWidgetStep } from '#web-components-regional/components/PaymentWidget/constants';
import TaskPage from '../TaskPage';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
  };
});

const mockNavigate = vi.fn();

vi.mock('react-router', () => ({
  useParams: vi.fn(),
  useLocation: vi.fn(() => ({ search: '' })),
  useNavigate: vi.fn(() => mockNavigate),
  useBlocker: vi.fn(),
  NavLink: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

let capturedOnExpire: (() => void) | undefined;

vi.mock('#web-components/components/CountdownTimer', () => ({
  default: ({ onExpire, className }: any) => {
    capturedOnExpire = onExpire;
    return <div data-xpath="countdown-timer" className={className} />;
  },
}));

vi.mock('#web-components/components/Modal', () => ({
  default: ({
    isOpen, title, children, submitText, cancelText, onSubmit, onClose,
  }: any) => {
    if (!isOpen) return null;
    return (
      <div data-xpath="session-expired-modal">
        <h2>{title}</h2>
        <p>{children}</p>
        <button type="button" onClick={onSubmit}>{submitText}</button>
        <button type="button" onClick={onClose}>{cancelText}</button>
      </div>
    );
  },
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, title, description }: any) => (
    <div data-xpath="standard-layout">
      <h1>{title}</h1>
      {description && <p data-xpath="layout-description">{description}</p>}
      {children}
    </div>
  ),
}));

let capturedWidgetProps: any;

vi.mock('#web-components-regional/components/PaymentWidget', async () => {
  const { PaymentWidgetStep: Steps } = await vi.importActual<any>(
    '#web-components-regional/components/PaymentWidget/constants',
  );
  return {
    PaymentWidgetStep: Steps,
    default: (props: any) => {
      capturedWidgetProps = props;
      return <div data-xpath="payment-widget" />;
    },
  };
});

let capturedRouterPromptEnabled: boolean | undefined;

vi.mock('#shared/utils/RouterPrompt', () => ({
  default: ({ enabled }: any) => {
    capturedRouterPromptEnabled = enabled;
    return null;
  },
}));

vi.mock('#web-components/components/Form', () => ({
  default: () => <div data-xpath="formio-form" />,
  FormioModule: {},
}));

vi.mock('#web-components/exports/formio', () => ({
  Formio: {
    use: vi.fn(),
    setBaseUrl: vi.fn(),
  },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: {
      language: 'en',
      getResourceBundle: vi.fn(),
      getFixedT: vi.fn(() => (s: string) => s),
    },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

const baseSelector = (selector: any) => {
  if (selector === selectUserTaskForm) return { components: [] };
  if (selector === selectSubmitApplicationStepValidationErrors) return [];
  if (selector === selectSignUserTaskValidationErrors) return [];
  if (selector === selectFormVariables) return {};
  if (selector === selectCurrentStep) return null;
  return null;
};

describe('TaskPage Unit', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    capturedOnExpire = undefined;
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useParams as any).mockReturnValue({ applicationId: 'app1', stepId: 'step1' });
    (useSelector as any).mockImplementation(baseSelector);
  });

  it('renders correctly', () => {
    render(<TaskPage />);
    expect(screen.getByTestId('standard-layout')).toBeInTheDocument();
    expect(screen.getByTestId('formio-form')).toBeInTheDocument();
  });

  it('dispatches getApplicationStepStatusRequest on mount', () => {
    render(<TaskPage />);
    expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
      type: 'applications/getApplicationStepStatusRequest',
    }));
  });

  it('does not render CountdownTimer for non-payment step', () => {
    render(<TaskPage />);
    expect(screen.queryByTestId('countdown-timer')).not.toBeInTheDocument();
  });
});

describe('TaskPage Unit — payment step', () => {
  const dispatchMock = vi.fn();

  const paymentStep = {
    id: 'step1',
    type: ApplicationStepType.payment,
    status: 'PENDING',
    details: {
      paymentId: 'pay-1',
      provider: 'provider',
      additionalInputSchema: [],
    },
  };

  const changeWidgetStep = (step: PaymentWidgetStep) => {
    act(() => { capturedWidgetProps.onStepChange(step); });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    capturedOnExpire = undefined;
    capturedWidgetProps = undefined;
    capturedRouterPromptEnabled = undefined;
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useParams as any).mockReturnValue({ applicationId: 'app1', stepId: 'step1' });
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCurrentStep) return paymentStep;
      return baseSelector(selector);
    });
  });

  it('does not render CountdownTimer or time limit message before the widget reports a step', () => {
    render(<TaskPage />);
    expect(screen.queryByTestId('countdown-timer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('layout-description')).not.toBeInTheDocument();
  });

  it('does not render CountdownTimer or time limit message on payment Step 1', () => {
    render(<TaskPage />);
    changeWidgetStep(PaymentWidgetStep.Step1);
    expect(screen.queryByTestId('countdown-timer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('layout-description')).not.toBeInTheDocument();
  });

  it.each([
    PaymentWidgetStep.Step2,
    PaymentWidgetStep.Step3,
    PaymentWidgetStep.Polling,
  ])('renders CountdownTimer and time limit message on %s', (step) => {
    render(<TaskPage />);
    changeWidgetStep(step);
    expect(screen.getByTestId('countdown-timer')).toBeInTheDocument();
    expect(screen.getByTestId('layout-description')).toHaveTextContent('task.paymentDescription');
  });

  it('hides CountdownTimer and message when returning to Step 1', () => {
    render(<TaskPage />);
    changeWidgetStep(PaymentWidgetStep.Step2);
    changeWidgetStep(PaymentWidgetStep.Step1);
    expect(screen.queryByTestId('countdown-timer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('layout-description')).not.toBeInTheDocument();
  });

  it('remounts CountdownTimer when moving from Step 1 to Step 2 again', () => {
    const { container } = render(<TaskPage />);
    changeWidgetStep(PaymentWidgetStep.Step2);
    const firstTimer = container.querySelector('[data-xpath="countdown-timer"]');
    changeWidgetStep(PaymentWidgetStep.Step1);
    changeWidgetStep(PaymentWidgetStep.Step2);
    const secondTimer = container.querySelector('[data-xpath="countdown-timer"]');
    expect(secondTimer).toBeInTheDocument();
    expect(secondTimer).not.toBe(firstTimer);
  });

  it('navigates to process list when payment is cancelled', () => {
    render(<TaskPage />);
    act(() => { capturedWidgetProps.onCancel(); });
    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.PROCESS_INSTANCE_LIST);
    expect(dispatchMock).not.toHaveBeenCalledWith(expect.objectContaining({
      type: expect.stringMatching(/cancel|delete|abort/i),
    }));
  });

  it('shows an error notification and redirects to service history when payment fails', () => {
    render(<TaskPage />);
    act(() => { capturedWidgetProps.onPaymentFailed(); });
    expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
      payload: expect.objectContaining({
        status: 'error',
        title: 'errors:notification.paymentFailed.title',
        message: 'errors:notification.paymentFailed.message',
      }),
    }));
    expect(mockNavigate).toHaveBeenCalledWith(TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED);
  });

  it.each([
    [PaymentWidgetStep.Loading, false],
    [PaymentWidgetStep.Step1, true],
    [PaymentWidgetStep.Step2, true],
    [PaymentWidgetStep.Step3, true],
    [PaymentWidgetStep.Polling, false],
  ])('sets RouterPrompt enabled for %s to %s', (step, expected) => {
    render(<TaskPage />);
    changeWidgetStep(step);
    expect(capturedRouterPromptEnabled).toBe(expected);
  });

  it('does not show session expired modal initially', () => {
    render(<TaskPage />);
    expect(screen.queryByTestId('session-expired-modal')).not.toBeInTheDocument();
  });

  it('shows session expired modal when onExpire is called', () => {
    render(<TaskPage />);
    changeWidgetStep(PaymentWidgetStep.Step2);
    act(() => { capturedOnExpire?.(); });
    expect(screen.getByTestId('session-expired-modal')).toBeInTheDocument();
    expect(screen.getByText('task.sessionExpiredTitle')).toBeInTheDocument();
    expect(screen.getByText('task.sessionExpiredText')).toBeInTheDocument();
  });

  it('calls navigate(0) when Start again is clicked', () => {
    render(<TaskPage />);
    changeWidgetStep(PaymentWidgetStep.Step2);
    act(() => { capturedOnExpire?.(); });
    fireEvent.click(screen.getByText('task.sessionExpiredStartAgain'));
    expect(mockNavigate).toHaveBeenCalledWith(0);
  });

  it('navigates to process list bypassing the leave prompt when Back to services is clicked', () => {
    render(<TaskPage />);
    changeWidgetStep(PaymentWidgetStep.Step2);
    act(() => { capturedOnExpire?.(); });
    fireEvent.click(screen.getByText('task.sessionExpiredBackToServices'));
    expect(mockNavigate).toHaveBeenCalledWith(
      ROUTES.PROCESS_INSTANCE_LIST,
      { state: { forceLeave: true } },
    );
  });
});
