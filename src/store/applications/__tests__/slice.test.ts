import { describe, it, expect } from 'vitest';
import { ApplicationStatus, ApplicationStepType, ApplicationStepStatus } from 'api/serviceManagement';
import type { ApplicationResponse, ApplicationStepDetails } from 'api/serviceManagement';
import reducer, {
  createApplicationSuccess,
  submitApplicationStepSuccess,
  getApplicationStepStatusSuccess,
  ApplicationsState,
} from '../slice';

describe('Applications Store slice', () => {
  const initialState: ApplicationsState = {
    currentApplication: null,
    currentStep: null,
  };

  const mockApplication: ApplicationResponse['application'] = {
    id: 'app-123',
    status: ApplicationStatus.inProgress,
    steps: [
      {
        id: 'step-1',
        type: ApplicationStepType.formSubmission,
        status: ApplicationStepStatus.pending,
      },
      {
        id: 'step-2',
        type: ApplicationStepType.asanSign,
        status: ApplicationStepStatus.pending,
      },
    ],
  };

  const mockFormSubmissionStep: ApplicationStepDetails = {
    title: 'Fill Application Form',
    id: 'step-1',
    type: ApplicationStepType.formSubmission,
    status: ApplicationStepStatus.pending,
    form: {
      key: 'application-form',
      evalContext: { userId: '123' },
      data: { name: 'John Doe' },
    },
  };

  const mockSignStep: ApplicationStepDetails = {
    title: 'Sign Document',
    id: 'step-2',
    type: ApplicationStepType.asanSign,
    status: ApplicationStepStatus.pending,
    details: {
      verification_code: 123456,
      ttl: 300,
    },
  };

  describe('createApplicationSuccess', () => {
    it('should set currentApplication when application is created successfully', () => {
      const action = createApplicationSuccess(mockApplication);
      const state = reducer(initialState, action);

      expect(state.currentApplication).toEqual(mockApplication);
      expect(state.currentStep).toBeNull();
    });

    it('should replace existing currentApplication', () => {
      const existingState: ApplicationsState = {
        currentApplication: {
          id: 'old-app',
          status: ApplicationStatus.completed,
          steps: [],
        },
        currentStep: mockFormSubmissionStep,
      };

      const action = createApplicationSuccess(mockApplication);
      const state = reducer(existingState, action);

      expect(state.currentApplication).toEqual(mockApplication);
      expect(state.currentStep).toEqual(mockFormSubmissionStep);
    });
  });

  describe('submitApplicationStepSuccess', () => {
    it('should update currentApplication after step submission', () => {
      const updatedApplication: ApplicationResponse['application'] = {
        ...mockApplication,
        status: ApplicationStatus.completed,
      };

      const action = submitApplicationStepSuccess(updatedApplication);
      const state = reducer(initialState, action);

      expect(state.currentApplication).toEqual(updatedApplication);
      expect(state.currentStep).toBeNull();
    });

    it('should update existing application state', () => {
      const existingState: ApplicationsState = {
        currentApplication: mockApplication,
        currentStep: mockFormSubmissionStep,
      };

      const updatedApplication: ApplicationResponse['application'] = {
        ...mockApplication,
        steps: [
          ...mockApplication.steps,
          {
            id: 'step-3',
            type: ApplicationStepType.formSubmission,
            status: ApplicationStepStatus.pending,
          },
        ],
      };

      const action = submitApplicationStepSuccess(updatedApplication);
      const state = reducer(existingState, action);

      expect(state.currentApplication).toEqual(updatedApplication);
      expect(state.currentApplication?.steps).toHaveLength(3);
      expect(state.currentStep).toEqual(mockFormSubmissionStep);
    });
  });

  describe('getApplicationStepStatusSuccess', () => {
    it('should set currentStep for form submission step', () => {
      const action = getApplicationStepStatusSuccess({ step: mockFormSubmissionStep });
      const state = reducer(initialState, action);

      expect(state.currentStep).toEqual(mockFormSubmissionStep);
      expect(state.currentApplication).toBeNull();
    });

    it('should set currentStep for sign step', () => {
      const action = getApplicationStepStatusSuccess({ step: mockSignStep, applicationId: 'app-123' });
      const state = reducer(initialState, action);

      expect(state.currentStep).toEqual(mockSignStep);
      expect(state.currentStep?.type).toBe(ApplicationStepType.asanSign);
      if (state.currentStep?.type === ApplicationStepType.asanSign) {
        expect(state.currentStep.details.verification_code).toBe(123456);
      }
    });

    it('should replace existing currentStep', () => {
      const existingState: ApplicationsState = {
        currentApplication: mockApplication,
        currentStep: mockFormSubmissionStep,
      };

      const action = getApplicationStepStatusSuccess({ step: mockSignStep, applicationId: 'app-123' });
      const state = reducer(existingState, action);

      expect(state.currentStep).toEqual(mockSignStep);
      expect(state.currentStep?.id).toBe('step-2');
      expect(state.currentApplication).toEqual(mockApplication);
    });
  });

  describe('initial state', () => {
    it('should return initial state when undefined state is passed', () => {
      const state = reducer(undefined, { type: 'unknown' });

      expect(state).toEqual(initialState);
    });
  });
});
