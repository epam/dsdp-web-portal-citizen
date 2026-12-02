import { buildURLQuery } from '#shared/utils/apiHelpers';
import { api } from '.';
import { PROCESS_MANAGEMENT_API_APPENDIX } from '../constants/baseUrl';

export interface EmployeeLookupPayload {
  pin: string;
  documentNumber: string;
}

export interface EmployeeLookupResult {
  id: string | null,
  employeePin: string,
  employeeFullName: string,
  documentNumber: string,
  services: DelegationService[],
  lastUpdatedByName: string | null,
  updatedAt: string | null,
  version: number | null,
}

export interface DelegationService {
  serviceId: string,
  serviceName: string,
  startDate: string | null,
  endDate: string | null,
  enabled: boolean,
}

export interface DelegationServiceAvailable extends Omit<DelegationService, 'enabled'> {
  enabled: boolean;
  serviceDescription: string;
}

export const lookupEmployee = (data: EmployeeLookupPayload) => api.post$<EmployeeLookupResult>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/employee-lookup`,
  data,
);

export interface Delegation {
  id: string;
  employeePin: string;
  employeeFullName: string;
  documentNumber: string;
  services: DelegationService[];
  lastUpdatedByName: string;
  updatedAt: string;
  version: number;
}

export interface PaginatedResponse<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasContent: boolean;
  numberOfElements: number;
}

export interface DelegationsParams {
  page: number;
  size: number;
}

export const getDelegations = (params: DelegationsParams) => api.get$<PaginatedResponse<Delegation>>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations?${buildURLQuery(params)}`,
);

export const getDelegation = (delegationId: string) => api.get$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}`,
);

export const getDelegationServices = (delegationId: string) => api.get$<DelegationServiceAvailable[]>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/services`,
);

export const createDelegation = (data: EmployeeLookupPayload) => api.post$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations`,
  data,
);

export interface DelegationServiceInput {
  serviceId: string;
  serviceName: string;
}

export const setDelegationServices = (
  delegationId: string,
  data: { services: DelegationServiceInput[] },
  version: number,
) => api.post$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/services?version=${version}`,
  data,
);

export const deleteDelegationServices = (delegationId: string, version: number) => api.delete$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/services?version=${version}`,
);

export const enableDelegationService = (delegationId: string, serviceId: string, version: number) => api.post$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/services/${serviceId}?version=${version}`,
  {},
);

export const disableDelegationService = (delegationId: string, serviceId: string, version: number) => api.delete$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/services/${serviceId}?version=${version}`,
);

export const removeDelegation = (delegationId: string, version: number) => api.delete$(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}?version=${version}`,
);

export interface DelegationServicePeriodInput {
  startDate: string | null;
  endDate: string | null;
}

export const updateDelegationService = (
  delegationId: string,
  serviceId: string,
  data: DelegationServicePeriodInput,
  version: number,
) => api.post$<Delegation>(
  `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/services/${serviceId}?version=${version}`,
  data,
);

export interface DelegationProcessInstance {
  processInstanceId: string;
  superProcessInstanceId: string;
  processDefinitionId: string;
  processDefinitionKey: string;
  processDefinitionName: string;
  businessKey: string;
  startTime: string;
  startUserId: string;
  status: {
    code: string;
    title: string;
  };
}

export interface DelegationHistoryTask {
  activityInstanceId: string;
  taskDefinitionKey: string;
  taskDefinitionName: string;
  processInstanceId: string;
  processDefinitionId: string;
  processDefinitionKey: string;
  processDefinitionName: string;
  businessKey: string | null;
  startTime: string;
  endTime: string;
  assignee: string;
  status?: {
    code: string;
    title: string;
  };
}

export interface DelegationAppLogListParams {
  delegationId: string;
  offset: number;
  limit: number;
  sort: string;
}

export const getDelegationProcessInstances = ({ delegationId, ...rest }: DelegationAppLogListParams) => {
  const urlQuery = buildURLQuery(rest);
  return api.get$<DelegationProcessInstance[]>(
    `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/runtime-instances?${urlQuery}`,
  );
};

export const getDelegationHistoryTasks = ({ delegationId, ...rest }: DelegationAppLogListParams) => {
  const urlQuery = buildURLQuery(rest);
  return api.get$<DelegationHistoryTask[]>(
    `${PROCESS_MANAGEMENT_API_APPENDIX}/delegations/${delegationId}/history-instances?${urlQuery}`,
  );
};
