import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import React from 'react';
import { Route, Routes } from 'react-router';

import { saveTaskRequest } from 'store/userTask';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getApplicationStepStatusRequest, submitApplicationStepRequest } from 'store/applications';
import { ApplicationStepStatus, ApplicationStepType } from 'api/serviceManagement';
import {
  portalRender,
  act,
  fireEvent,
  screen,
} from '#shared/utils/testUtils';
import { Formio } from '#web-components/exports/formio';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import { FORMIO_EVENT, FormSubmission } from '#web-components/components/Form/types';

import TaskPage from '../TaskPage';

const mockNavigate = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-router')>();
  return {
    ...original,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('#web-components/components/Form', () => {
  function MockForm(props: any) {
    const { onCustomEvent } = props;

    const triggerPathNavigation = () => {
      const formSubmission: FormSubmission<{ [NAVIGATION_PATH]: string }> = {
        data: { [NAVIGATION_PATH]: '/some/path' },
      };
      onCustomEvent?.({ type: FORMIO_EVENT.NAVIGATION, data: formSubmission });
    };

    const triggerCompleteTask = () => {
      const formSubmission: FormSubmission<Record<string, never>> = { data: {} };
      onCustomEvent?.({ type: FORMIO_EVENT.NAVIGATION, data: formSubmission });
    };

    return (
      <div data-xpath="mock-form">
        <button type="button" onClick={triggerPathNavigation}>path-nav</button>
        <button type="button" onClick={triggerCompleteTask}>complete-task</button>
      </div>
    );
  }
  MockForm.FormioModule = {};
  return { default: MockForm, FormioModule: {} };
});

vi.mock('#web-components-regional/components/AzSignatureWidget', () => {
  return {
    default: () => 'AzSignatureWidget',
  };
});
vi.mock('#web-components-regional/components/SignatureWidget', () => {
  return {
    default: ({ onSignText, onNavigation }: any) => (
      <div data-xpath="sign-widget">
        <button type="button" onClick={() => onSignText('test-signature')}>sign-text</button>
        <button type="button" onClick={() => onNavigation('back-code')}>sign-navigation</button>
      </div>
    ),
  };
});
vi.mock('react-i18next', async (importOriginal) => {
  const i18nReact: typeof import('react-i18next') = await importOriginal();
  const t = (str: string) => str;
  return {
    ...i18nReact,
    useTranslation: () => ({
      t,
      i18n: {
        getResourceBundle: vi.fn(),
        getFixedT: vi.fn(),
        language: 'en',
        options: { nsSeparator: ':' },
        t,
      },
    }),
  };
});

const submitButtonComponent = {
  autofocus: false,
  input: true,
  label: 'Submit',
  tableView: false,
  key: 'submit',
  size: 'md',
  leftIcon: '',
  rightIcon: '',
  block: false,
  action: 'submit',
  disableOnInvalid: false,
  theme: 'primary',
  type: 'button',
};

const inputRequiredComponent = {
  input: true,
  inputType: 'text',
  inputMask: '',
  label: 'Input Test',
  key: 'input',
  placeholder: 'Input Test',
  defaultValue: 'test',
  hidden: false,
  validate: {
    required: true,
  },
  validateOn: 'change',
  conditional: {
    show: '',
    when: null,
    eq: '',
  },
  type: 'textfieldLatest',
  labelPosition: 'top',
  inputFormat: 'plain',
};

const createState = ({ components = [], eSign }: { components?: Array<Record<string, unknown>>, eSign?: boolean }) => {
  return getCommonReduxMockState({
    applications: {
      currentApplication: null,
      currentStep: null,
    },
    userTask: {
      form: {
        components,
      },
      data: {
        eSign,
      },
    },
  });
};

const createStepState = (currentStep: Record<string, unknown>, components: Array<Record<string, unknown>> = []) => {
  return getCommonReduxMockState({
    applications: {
      currentApplication: null,
      currentStep,
    },
    userTask: {
      form: {
        components,
      },
    },
  });
};

const formSignatureStep = {
  id: 'test-step-id',
  title: 'Sign form',
  type: ApplicationStepType.formSignature,
  status: ApplicationStepStatus.pending,
  form: { key: 'form-key', evalContext: {}, data: {} },
};

const renderStepPage = (preloadedState: ReturnType<typeof createStepState>, dispatchMock = vi.fn()) => portalRender(
  <Routes>
    <Route element={<TaskPage />} path="/:applicationId/:stepId" />
  </Routes>,
  {
    preloadedState,
    dispatchMock,
    locationSettings: { pathname: '/test-app-id/test-step-id' },
  },
);

describe('TaskPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();

      portalRender(
        <Routes>
          <Route element={<TaskPage />} path="/:applicationId/:stepId" />
        </Routes>,
        {
          preloadedState: createState({}),
          dispatchMock,
          locationSettings: { pathname: '/test-app-id/test-step-id' },
        },
      );

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: getApplicationStepStatusRequest.type,
      }));
    });

    it('should not render formio submit if signature is present', () => {
      const dispatchMock = vi.fn();

      const { container } = portalRender(<TaskPage />, {
        preloadedState: createState({ components: [submitButtonComponent], eSign: true }),
        dispatchMock,
      });

      expect(container.getElementsByClassName('formio-component-submit')).toHaveLength(0);
    });
  });

  describe('form signature step', () => {
    it('should render the signature widget for form_signature step', () => {
      renderStepPage(createStepState(formSignatureStep));

      expect(screen.getByText('sign-text')).toBeInTheDocument();
      expect(screen.queryByText('AzSignatureWidget')).not.toBeInTheDocument();
    });

    it('should not render the signature widget for form_submission step', () => {
      renderStepPage(createStepState({
        ...formSignatureStep,
        type: ApplicationStepType.formSubmission,
      }));

      expect(screen.queryByText('sign-text')).not.toBeInTheDocument();
      expect(screen.queryByText('AzSignatureWidget')).not.toBeInTheDocument();
    });

    it('should keep the Az signature widget for asan sign step', () => {
      renderStepPage(createStepState({
        id: 'test-step-id',
        title: 'Sign',
        type: ApplicationStepType.asanSign,
        status: ApplicationStepStatus.pending,
        details: { verification_code: 1234, ttl: 60 },
      }));

      expect(screen.getByText('AzSignatureWidget')).toBeInTheDocument();
      expect(screen.queryByText('sign-text')).not.toBeInTheDocument();
    });

    it('should dispatch submit step request with signature on sign', () => {
      const dispatchMock = vi.fn();
      renderStepPage(createStepState(formSignatureStep), dispatchMock);

      fireEvent.click(screen.getByText('sign-text'));

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: submitApplicationStepRequest.type,
        payload: expect.objectContaining({
          applicationId: 'test-app-id',
          stepId: 'test-step-id',
          signature: 'test-signature',
        }),
      }));
    });

    it('should dispatch submit step request with navigation code without signature', () => {
      const dispatchMock = vi.fn();
      renderStepPage(createStepState(formSignatureStep), dispatchMock);

      fireEvent.click(screen.getByText('sign-navigation'));

      const submitCall = dispatchMock.mock.calls
        .map(([action]) => action)
        .find((action) => action.type === submitApplicationStepRequest.type);
      expect(submitCall.payload.data).toEqual(expect.objectContaining({ [NAVIGATION_CODE]: 'back-code' }));
      expect(submitCall.payload.signature).toBeUndefined();
    });
  });

  describe('handleCustomEvent navigation', () => {
    it('navigates to NAVIGATION_PATH and does not dispatch completeTask', () => {
      const dispatchMock = vi.fn();

      portalRender(<TaskPage />, {
        preloadedState: createState({}),
        dispatchMock,
      });

      fireEvent.click(screen.getByText('path-nav'));

      expect(mockNavigate).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/some/path');
      expect(dispatchMock).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: submitApplicationStepRequest.type }),
      );
    });

    it('dispatches completeTask when NAVIGATION event has no NAVIGATION_PATH', () => {
      const dispatchMock = vi.fn();

      portalRender(<TaskPage />, {
        preloadedState: createState({}),
        dispatchMock,
      });

      fireEvent.click(screen.getByText('complete-task'));

      expect(mockNavigate).not.toHaveBeenCalled();
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: submitApplicationStepRequest.type }),
      );
    });
  });

  // waiting for formio is unstable and sometimes fails on a pipeline. Only for local use.
  describe.skip('save partial', () => {
    it('should call save if data is valid', async () => {
      const dispatchMock = vi.fn();
      const ref = React.createRef<Formio>();

      portalRender(<TaskPage ref={ref} />, {
        preloadedState: createState({ components: [inputRequiredComponent, submitButtonComponent] }),
        dispatchMock,
      });
      const saveButton = screen.getByRole('button', { name: 'sideBar.saveButton' });

      await act(async () => {
        // need to wait for formio to load
        await (ref.current as any).instance.ready;
        fireEvent.click(saveButton);
      });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({ type: saveTaskRequest.type }));
    });

    it('should not call save if data is invalid', async () => {
      const dispatchMock = vi.fn();
      const ref = React.createRef<Formio>();

      portalRender(<TaskPage ref={ref} />, {
        preloadedState: createState({
          components: [
            {
              ...inputRequiredComponent,
              defaultValue: '',
            },
            submitButtonComponent,
          ],
        }),
        dispatchMock,
      });
      const saveButton = screen.getByRole('button', { name: 'sideBar.saveButton' });

      await act(async () => {
        // need to wait for formio to load
        await (ref.current as any).instance.ready;
        fireEvent.click(saveButton);
      });

      expect(dispatchMock).not.toHaveBeenCalledWith(expect.objectContaining({ type: saveTaskRequest.type }));
    });
  });
});
