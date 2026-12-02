import { describe, it, expect } from 'vitest';
import { ApplicationStatus, ApplicationStepType, ApplicationStepStatus } from 'api/serviceManagement';
import type { ApplicationResponse, ApplicationStepDetails } from 'api/serviceManagement';
import type { RootState } from 'store/rootReducer';
import { selectCurrentStepForm } from '../selectors';

describe('Applications Store selectors', () => {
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

  describe('selectCurrentStepForm', () => {
    it('should return form for formSubmission step', () => {
      const mockState = {
        applications: {
          currentApplication: mockApplication,
          currentStep: mockFormSubmissionStep,
        },
      } as RootState;

      const form = selectCurrentStepForm(mockState);

      if (mockFormSubmissionStep.type === ApplicationStepType.formSubmission) {
        expect(form).toEqual(mockFormSubmissionStep.form);
      }
      expect(form?.key).toBe('application-form');
    });

    it('should return form for signatureUpload step', () => {
      const mockSignatureUploadStep: ApplicationStepDetails = {
        title: 'Upload Signature',
        id: 'step-3',
        type: ApplicationStepType.signatureUpload,
        status: ApplicationStepStatus.pending,
        form: {
          key: 'signature-upload-form',
          evalContext: { userId: '456' },
          data: { documentId: 'doc-789' },
        },
      };

      const mockState = {
        applications: {
          currentApplication: mockApplication,
          currentStep: mockSignatureUploadStep,
        },
      } as RootState;

      const form = selectCurrentStepForm(mockState);

      if (mockSignatureUploadStep.type === ApplicationStepType.signatureUpload) {
        expect(form).toEqual(mockSignatureUploadStep.form);
      }
      expect(form?.key).toBe('signature-upload-form');
    });

    it('should return null for sign step', () => {
      const mockState = {
        applications: {
          currentApplication: mockApplication,
          currentStep: mockSignStep,
        },
      } as RootState;

      const form = selectCurrentStepForm(mockState);

      expect(form).toBeNull();
    });

    it('should return null when currentStep is null', () => {
      const mockState = {
        applications: {
          currentApplication: mockApplication,
          currentStep: null,
        },
      } as RootState;

      const form = selectCurrentStepForm(mockState);

      expect(form).toBeNull();
    });
  });
});
