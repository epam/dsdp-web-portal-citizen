import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import React from 'react';
import { Route, Routes } from 'react-router';
import { Action, applyMiddleware, createStore } from 'redux';
import { createEpicMiddleware } from 'redux-observable';
import { of, Subject } from 'rxjs';

import * as api from 'api/serviceManagement';
import * as formApi from 'api/formInteraction';
import { ApplicationStepStatus, ApplicationStepType } from 'api/serviceManagement/types';
import type { ApplicationStepDetails, FormSubmissionStep } from 'api/serviceManagement';
import { rootReducer, RootState } from 'store/rootReducer';
import { getApplicationStepStatusEpic } from 'store/applications/operations';
import { portalRender, waitFor } from '#shared/utils/testUtils';
import { Formio } from '#web-components/exports/formio';

import TaskPage from '../TaskPage';

vi.mock('api/serviceManagement', async (importOriginal) => {
  const actual = await importOriginal<typeof import('api/serviceManagement')>();
  return {
    ...actual,
    getApplicationStepStatus: vi.fn(),
  };
});

vi.mock('api/formInteraction', async (importOriginal) => {
  const actual = await importOriginal<typeof import('api/formInteraction')>();
  return {
    ...actual,
    getForm: vi.fn(),
  };
});

vi.mock('#web-components-regional/components/AzSignatureWidget', () => ({
  default: () => 'SignatureWidget',
}));

// The real Formio form is rendered, so i18n.getFixedT must return a working t function
vi.mock('react-i18next', async (importOriginal) => {
  const i18nReact: typeof import('react-i18next') = await importOriginal();
  const t = (str: string) => str;
  const i18n = {
    getResourceBundle: vi.fn(),
    getFixedT: () => t,
    language: 'en',
    options: { nsSeparator: ':' },
    t,
  };
  return {
    ...i18nReact,
    useTranslation: () => ({ t, i18n }),
  };
});

const getApplicationStepStatusApiMock = vi.mocked(api.getApplicationStepStatus);
const getFormApiMock = vi.mocked(formApi.getForm);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getFormioForms = () => Object.values((Formio as any).forms) as any[];

const step: ApplicationStepDetails & FormSubmissionStep = {
  id: 'ba194af7-b0cd-11f1-9a7a-328bd74c5571',
  title: 'Test step',
  type: ApplicationStepType.formSubmission,
  status: ApplicationStepStatus.pending,
  form: {
    key: 'dsv-temp-test-form',
    evalContext: {
      test: 'test',
      test2: { one: '1' },
    },
    data: { one: '1' },
  },
};

const form = {
  key: 'dsv-temp-test-form',
  components: [{
    type: 'hidden',
    key: 'probe',
    input: true,
  }],
};

const createTestStore = () => {
  const epicMiddleware = createEpicMiddleware<Action, Action, RootState>();
  const store = createStore(rootReducer(), applyMiddleware(epicMiddleware));
  epicMiddleware.run(getApplicationStepStatusEpic);
  return store;
};

describe('TaskPage formVariables', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exposes step evalContext as formVariables to form scripts', async () => {
    const stepResponse$ = new Subject<{ response: ApplicationStepDetails }>();
    getApplicationStepStatusApiMock.mockReturnValue(stepResponse$ as never);
    getFormApiMock.mockReturnValue(of({ response: form }) as never);

    portalRender(
      <Routes>
        <Route element={<TaskPage />} path="/:applicationId/:stepId" />
      </Routes>,
      {
        store: createTestStore(),
        locationSettings: { pathname: '/test-app-id/test-step-id' },
        // The portal mounts via ReactDOM.render (see src/index.tsx), so store updates coming from
        // an async API response are not batched: every dispatch causes a separate render.
        legacyRoot: true,
      },
    );

    // Resolve the request outside act(), the same way an XHR callback does in the browser.
    stepResponse$.next({ response: step });
    stepResponse$.complete();

    const formioInstance = await waitFor(() => {
      const [instance] = getFormioForms();
      expect(instance).toBeDefined();
      return instance;
    });
    await formioInstance.ready;

    expect(getFormioForms()).toHaveLength(1);
    expect(formioInstance.getComponent('probe').evalContext().formVariables).toEqual(step.form.evalContext);
  });
});
