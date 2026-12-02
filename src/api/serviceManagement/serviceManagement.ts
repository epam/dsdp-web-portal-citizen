import { api } from 'api';
import { SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX } from 'constants/baseUrl';
import { ApplicationResponse, ApplicationStepDetails } from './types';

export const createApplication = (serviceId: string, data: Record<string, unknown> = {}) => {
  return api.post$<ApplicationResponse>(
    `${SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX}/services/${serviceId}/applications`,
    { data },
  );
};

export const submitApplicationStep = (applicationId: string, stepId: string, data: Record<string, unknown> = {}) => {
  return api.post$<ApplicationResponse>(
    `${SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX}/applications/${applicationId}/steps/${stepId}/submit`,
    { data },
  );
};

export const submitApplicationStepWithSign = (
  applicationId: string,
  stepId: string,
  data: Record<string, unknown>,
  signature: string,
) => {
  return api.post$<ApplicationResponse>(
    `${SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX}/applications/${applicationId}/steps/${stepId}/submit-with-sign`,
    { data, signature },
  );
};

export const getApplicationStepStatus = (applicationId: string, stepId: string) => {
  return api.get$<ApplicationStepDetails>(
    `${SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX}/applications/${applicationId}/steps/${stepId}`,
  );
};

export const getApplicationDetails = (applicationId: string) => {
  return api.get$<ApplicationResponse>(
    `${SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX}/applications/${applicationId}`,
  );
};
