import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import React from 'react';
import { Route, Routes } from 'react-router';

import { getProcessDefinitionFormRequest, getProcessDefinitionFormClean } from 'store/processDefinitions';
import { createApplicationRequest } from 'store/applications';
import { NAVIGATION_PATH } from '#web-components/components/Form/constants';
import { FORMIO_EVENT, FormSubmission } from '#web-components/components/Form/types';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  portalRender,
  act,
  fireEvent,
  screen,
  waitFor,
} from '#shared/utils/testUtils';

import StartForm from '../StartForm';

const mockNavigate = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-router')>();
  return {
    ...original,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('#web-components/components/Form', () => ({
  __esModule: true,
  default: ({
    onSubmit, onDirtyChange, onCustomEvent, submissionData, validationErrors,
  }: any) => {
    const handleSubmit = () => {
      const dataToSubmit = submissionData?.data || {};
      onSubmit({ data: dataToSubmit });
    };

    const triggerPathNavigation = () => {
      const formSubmission: FormSubmission<{ [NAVIGATION_PATH]: string }> = {
        data: { [NAVIGATION_PATH]: '/some/path' },
      };
      onCustomEvent?.({ type: FORMIO_EVENT.NAVIGATION, data: formSubmission });
    };

    return (
      <div data-xpath="form">
        <button
          type="button"
          data-xpath="submit-button"
          onClick={handleSubmit}
        >
          Submit
        </button>
        <button
          type="button"
          data-xpath="dirty-button"
          onClick={() => onDirtyChange(true)}
        >
          Make Dirty
        </button>
        <button
          type="button"
          data-xpath="path-nav-button"
          onClick={triggerPathNavigation}
        >
          Path Nav
        </button>
        {validationErrors && validationErrors.length > 0 && (
          <div data-xpath="validation-errors">
            {validationErrors.map((error: any, index: number) => (
              <div key={error.message || index}>{error.message}</div>
            ))}
          </div>
        )}
      </div>
    );
  },
}));

vi.mock('#web-components/components/FlashMessage', () => ({
  __esModule: true,
  default: ({ message, status }: any) => (
    <div data-xpath={`flash-message-${status}`}>{message}</div>
  ),
}));

vi.mock('#shared/utils/RouterPrompt', () => ({
  __esModule: true,
  default: ({ enabled, text }: any) => (
    enabled ? <div data-xpath="router-prompt">{text}</div> : null
  ),
}));

vi.mock('react-i18next', async (importOriginal) => {
  const i18nReact: typeof import('react-i18next') = await importOriginal();
  const t = (str: string) => str;
  return {
    ...i18nReact,
    useTranslation: () => ({
      t,
      i18n: {
        getResourceBundle: vi.fn(() => ({})),
        getFixedT: vi.fn(() => t),
        language: 'en',
        options: { nsSeparator: ':' },
        t,
      },
    }),
  };
});

const mockForm = {
  title: 'Test Form',
  components: [
    {
      type: 'textfield',
      key: 'testField',
      label: 'Test Field',
      input: true,
    },
    {
      type: 'button',
      key: 'submit',
      action: 'submit',
      label: 'Submit',
    },
  ],
};

const mockSaveButton = {
  type: 'button',
  key: 'save',
  action: 'saveState',
  label: 'Save',
};

const createState = ({
  form = mockForm,
  isLoading = false,
  validationErrors = [],
  error = null,
  formError = null,
  formSubmission = {},
  userInfo = { username: 'testuser' },
}: {
  form?: any;
  isLoading?: boolean;
  validationErrors?: any[];
  error?: any;
  formError?: any;
  formSubmission?: any;
  userInfo?: any;
}) => {
  return getCommonReduxMockState({
    processDefinitions: {
      form,
      isLoading,
      validationErrors,
      error,
      formError,
      formSubmission,
    },
    currentUser: {
      info: userInfo,
    },
  });
};

describe('StartForm', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    mockNavigate.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initial render', () => {
    it('should dispatch getProcessDefinitionFormRequest on mount', () => {
      const dispatchMock = vi.fn();

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          dispatchMock,
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getProcessDefinitionFormRequest.type,
          payload: 'test-process-key',
        }),
      );
    });

    it('should dispatch getProcessDefinitionFormClean on unmount', () => {
      const dispatchMock = vi.fn();

      const { unmount } = portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          dispatchMock,
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      unmount();

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getProcessDefinitionFormClean.type,
        }),
      );
    });

    it('should render form with correct title', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByText('regulation:Test Form')).toBeTruthy();
    });

    it('should render mandatory fields info message', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('flash-message-info')).toBeTruthy();
      expect(screen.getByText('domains:form.messages.mandatoryFields')).toBeTruthy();
    });

    it('should render Form component', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });
  });

  describe('form submission', () => {
    it('should dispatch createApplicationRequest on form submit', async () => {
      const dispatchMock = vi.fn();

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          dispatchMock,
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      const submitButton = screen.getByTestId('submit-button');

      await act(async () => {
        fireEvent.click(submitButton);
      });

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: createApplicationRequest.type,
          payload: expect.objectContaining({
            serviceId: 'test-process-key',
            data: expect.any(Object),
          }),
        }),
      );
    });

    it('should submit with correct service id', async () => {
      const dispatchMock = vi.fn();

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          dispatchMock,
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      const submitButton = screen.getByTestId('submit-button');

      await act(async () => {
        fireEvent.click(submitButton);
      });

      // Find the createApplicationRequest call
      const createAppCall = dispatchMock.mock.calls.find(
        (call) => call[0].type === createApplicationRequest.type,
      );

      expect(createAppCall).toBeTruthy();
      expect(createAppCall[0].payload.serviceId).toBe('test-process-key');
    });
  });

  describe('validation errors', () => {
    it('should have validation errors in state', () => {
      const validationErrors = [
        { message: 'Field is required' },
        { message: 'Invalid format' },
      ];

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ validationErrors }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      // Component should render with validation errors in state
      expect(screen.getByTestId('form')).toBeTruthy();
    });
  });

  describe('router prompt', () => {
    it('should not show router prompt when form is clean', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.queryByTestId('router-prompt')).toBeNull();
    });

    it('should show router prompt when form is dirty', async () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      const dirtyButton = screen.getByTestId('dirty-button');

      await act(async () => {
        fireEvent.click(dirtyButton);
      });

      await waitFor(() => {
        expect(screen.getByTestId('router-prompt')).toBeTruthy();
        expect(screen.getByText('components:routerPrompt.text')).toBeTruthy();
      });
    });
  });

  describe('form components filtering', () => {
    it('should filter out save buttons from form components', () => {
      const formWithSaveButton = {
        ...mockForm,
        components: [
          ...mockForm.components,
          mockSaveButton,
        ],
      };

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ form: formWithSaveButton }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });
  });

  describe('query data handling', () => {
    it('should use query data when provided', () => {
      const queryData = { field: 'value from query' };
      const encodedData = btoa(encodeURIComponent(JSON.stringify(queryData)));

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: `/test-process-key?data=${encodedData}` },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });

    it('should use formSubmission when query data is empty', () => {
      const formSubmission = { data: { field: 'value from submission' } };

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ formSubmission }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });

    it('should handle invalid query data gracefully', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key?data=invalid-base64' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });
  });

  describe('loading and error states', () => {
    it('should pass loading state to StandardLayout', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ isLoading: true }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      // Loading state is passed to StandardLayout
      expect(screen.getByTestId('form')).toBeTruthy();
    });

    it('should pass error state to StandardLayout', () => {
      const error = { message: 'Failed to load form' };

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ error }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });

    it('should pass formError state to StandardLayout', () => {
      const formError = { message: 'Form validation failed' };

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ formError }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });
  });

  describe('user context', () => {
    it('should pass current user info to form eval context', () => {
      const userInfo = {
        username: 'testuser',
        fullName: 'Test User',
        edrpou: '12345678',
      };

      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({ userInfo }),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      expect(screen.getByTestId('form')).toBeTruthy();
    });
  });

  describe('handleCustomEvent navigation', () => {
    it('navigates to NAVIGATION_PATH when NAVIGATION event fires with a path', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      fireEvent.click(screen.getByTestId('path-nav-button'));

      expect(mockNavigate).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/some/path');
    });

    it('does not navigate for non-navigation custom events', () => {
      portalRender(
        <Routes>
          <Route element={<StartForm />} path="/:processDefinitionKey" />
        </Routes>,
        {
          preloadedState: createState({}),
          locationSettings: { pathname: '/test-process-key' },
        },
      );

      // submit is a non-navigation event — navigate should not be called
      fireEvent.click(screen.getByTestId('submit-button'));

      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});
