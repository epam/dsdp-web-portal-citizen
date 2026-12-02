import { api } from '.';

export interface ContactUsPayload {
  fullName: string;
  email: string;
  applicationDescription: string;
  consent: boolean;
  captchaToken?: string;
}

export interface SubmitResponse {
  requestId: string;
}

export const submitContactUs = (data: ContactUsPayload) => api.post$<SubmitResponse>(
  'api/contact-us/submit',
  data as unknown as Record<string, unknown>,
);
