import type { FormioFieldSchema } from '#web-components-regional';

export enum ApplicationStatus {
  completed = 'COMPLETED',
  inProgress = 'IN_PROGRESS',
  suspended = 'SUSPENDED',
  terminated = 'TERMINATED',
}

export enum ApplicationStepStatus {
  success = 'SUCCESS',
  pending = 'PENDING',
  suspended = 'SUSPENDED',
  rejected = 'REJECTED',
}

export enum ApplicationStepType {
  asanSign = 'asan_imza',
  simaSign = 'sima-app',
  formSubmission = 'form_submission',
  signatureUpload = 'signature_upload',
  payment = 'payment',
  formSignature = 'form_signature',
}

export interface ApplicationStep<T extends ApplicationStepType = ApplicationStepType> {
  id: string;
  type: T;
  status: ApplicationStepStatus;
}

export interface ApplicationResponse {
  application: {
    id: string;
    status: ApplicationStatus;
    steps: ApplicationStep[];
  };
}
export type AsanSignStep = ApplicationStep<ApplicationStepType.asanSign> & {
  details: {
    verification_code: number;
    ttl: number; // seconds
  };
};
export type SimaSignStep = ApplicationStep<ApplicationStepType.simaSign> & {
  details: {
    url: string;
    ttl: number; // seconds
  };
};
export type FormSubmissionStep = ApplicationStep<ApplicationStepType.formSubmission> & {
  form: {
    key: string;
    evalContext: Record<string, unknown>;
    data: Record<string, unknown>;
  };
};
export type SignatureUpload = ApplicationStep<ApplicationStepType.signatureUpload> & {
  form: {
    key: string;
    evalContext: Record<string, unknown>;
    data: Record<string, unknown>;
  };
};
export type FormSignatureStep = ApplicationStep<ApplicationStepType.formSignature> & {
  form: {
    key: string;
    evalContext: Record<string, unknown>;
    data: Record<string, unknown>;
  };
};
export type PaymentStep = ApplicationStep<ApplicationStepType.payment> & {
  details: {
    paymentId: string;
    provider: string;
    additionalInputSchema: FormioFieldSchema[];
  };
};

export type ApplicationStepDetails = {
  title: string;
} & (AsanSignStep | SimaSignStep | FormSubmissionStep | SignatureUpload | FormSignatureStep | PaymentStep);
