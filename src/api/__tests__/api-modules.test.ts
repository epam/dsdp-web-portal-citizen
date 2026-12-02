import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { of } from 'rxjs';
import { ajax } from 'rxjs/ajax';

vi.mock('rxjs/ajax', () => ({
  ajax: vi.fn(),
}));

vi.mock('constants/baseUrl', () => ({
  CARDS_API_APPENDIX: 'api/cards',
  FORM_PROVIDER_API_APPENDIX: 'api/forms',
  HISTORY_API_APPENDIX: 'api/history',
  PROCESS_MANAGEMENT_API_APPENDIX: 'api/process',
  TASK_MANAGEMENT_API_APPENDIX: 'api/task',
  DOCUMENTS_MANAGEMENT_API_ALPHA: 'api/documents',
  DOCUMENTS_MANAGEMENT_API_APPENDIX: 'documents',
  SERVICE_MANAGEMENT_V1_ALPHA_API_APPENDIX: 'api/service-management',
}));

vi.mock('constants/entities', () => ({
  ENTITIES: {
    TASK: 'tasks',
    PROCESS_DEFINITION: 'process-definition',
    PROCESS_INSTANCE_PLURAL: 'process-instances',
  },
}));

vi.mock('#shared/utils/apiHelpers', () => ({
  buildURLQuery: (params: Record<string, unknown>) => new URLSearchParams(
    Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)]),
    ),
  ).toString(),
}));

vi.mock('#web-components/components/Form/types', () => ({}));
vi.mock('#shared/types/task', () => ({}));
vi.mock('#shared/types/common', () => ({}));
vi.mock('#shared/types/processDefinition', () => ({}));
vi.mock('#shared/types/processInstance', () => ({}));
vi.mock('types/settings', () => ({}));

vi.mock('api', async () => {
  const { ajax: ajaxFn } = await import('rxjs/ajax');
  const makeApi = () => ({
    get$: (url: string) => (ajaxFn as any)({ url, method: 'GET' }),
    post$: (url: string, body?: unknown) => (ajaxFn as any)({ url, method: 'POST', body }),
  });
  return { api: makeApi() };
});

const ajaxMock = vi.mocked(ajax);

beforeEach(() => {
  vi.clearAllMocks();
  ajaxMock.mockReturnValue(of({ response: {} }) as any);
});

// ─── cards ───────────────────────────────────────────────────────────────────
describe('api/cards', () => {
  it('getCardList calls correct url', async () => {
    const { getCardList } = await import('../cards');
    getCardList().subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/cards/meta'), method: 'GET',
    }));
  });

  it('getCard calls correct url with cardId', async () => {
    const { getCard } = await import('../cards');
    getCard('my-card').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/cards/my-card'), method: 'GET',
    }));
  });
});

// ─── formInteraction ─────────────────────────────────────────────────────────
describe('api/formInteraction', () => {
  it('getForm calls correct url with formKey', async () => {
    const { getForm } = await import('../formInteraction');
    getForm('test-form').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/forms/test-form'), method: 'GET',
    }));
  });
});

// ─── documentsManagement ─────────────────────────────────────────────────────
describe('api/documentsManagement', () => {
  const documents = [
    { id: 'id1', fieldName: 'field1' },
    { id: 'id2', fieldName: 'field2' },
  ];

  afterEach(() => {
    delete ENVIRONMENT_VARIABLES.mode;
  });

  it('getFilesMetadata calls v1alpha url with ids only', async () => {
    const { getFilesMetadata } = await import('../documentsManagement');
    getFilesMetadata(documents, 'process-1', 'task-1').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/documents/search'),
      method: 'POST',
      body: { documents: ['id1', 'id2'] },
    }));
  });

  it('getFilesMetadata calls the legacy url in drdp mode', async () => {
    ENVIRONMENT_VARIABLES.mode = 'drdp';
    const { getFilesMetadata } = await import('../documentsManagement');
    getFilesMetadata(documents, 'process-1', 'task-1').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('documents/process-1/task-1/search'),
      method: 'POST',
      body: { documents },
    }));
  });
});

// ─── history ─────────────────────────────────────────────────────────────────
describe('api/history', () => {
  it('getProcessInstancesHistory calls correct url with params', async () => {
    const { getProcessInstancesHistory } = await import('../history');
    getProcessInstancesHistory({ page: 1, pageSize: 10 } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/history/process-instances'),
      method: 'GET',
    }));
  });
});

// ─── processInstance ─────────────────────────────────────────────────────────
describe('api/processInstance', () => {
  it('getProcessInstancesList calls correct url', async () => {
    const { getProcessInstancesList } = await import('../processInstance');
    getProcessInstancesList({ page: 1, pageSize: 5 } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('process-instances'),
      method: 'GET',
    }));
  });
});

// ─── processDefinition ───────────────────────────────────────────────────────
describe('api/processDefinition', () => {
  it('getProcessListDefinitions calls correct url', async () => {
    const { getProcessListDefinitions } = await import('../processDefinition');
    getProcessListDefinitions().subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('process-definition'),
      method: 'GET',
    }));
  });

  it('getGroupedProcessListDefinitions calls grouped url', async () => {
    const { getGroupedProcessListDefinitions } = await import('../processDefinition');
    getGroupedProcessListDefinitions().subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('grouped-process-definition'),
      method: 'GET',
    }));
  });

  it('startProcess calls correct url and method', async () => {
    const { startProcess } = await import('../processDefinition');
    startProcess('my-process').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('my-process/start'),
      method: 'POST',
    }));
  });

  it('startProcessWithForm calls correct url with formData', async () => {
    const { startProcessWithForm } = await import('../processDefinition');
    startProcessWithForm('my-process', { field: 'value' }).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('my-process/start-with-form'),
      method: 'POST',
    }));
  });

  it('getProcessDefinitionByKey calls correct url', async () => {
    const { getProcessDefinitionByKey } = await import('../processDefinition');
    getProcessDefinitionByKey('my-key').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('process-definition/my-key'),
      method: 'GET',
    }));
  });
});

// ─── settings ────────────────────────────────────────────────────────────────
describe('api/settings', () => {
  it('getSettings calls correct url', async () => {
    const { getSettings } = await import('../settings');
    getSettings().subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api/settings/me'),
      method: 'GET',
    }));
  });

  it('activateChannel calls correct url', async () => {
    const { activateChannel } = await import('../settings');
    activateChannel('email', { address: 'test@example.com' }).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('channels/email/activate'),
      method: 'POST',
    }));
  });

  it('deactivateChannel calls correct url', async () => {
    const { deactivateChannel } = await import('../settings');
    deactivateChannel('diia').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('channels/diia/deactivate'),
      method: 'POST',
    }));
  });

  it('validateChannel calls correct url', async () => {
    const { validateChannel } = await import('../settings');
    validateChannel('email', { address: 'test@example.com' } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('channels/email/validate'),
      method: 'POST',
    }));
  });

  it('verifyChannel calls correct url', async () => {
    const { verifyChannel } = await import('../settings');
    verifyChannel('diia', { address: 'test' } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('channels/diia/verify'),
      method: 'POST',
    }));
  });
});

// ─── taskManagement ──────────────────────────────────────────────────────────
describe('api/taskManagement', () => {
  it('getTaskById calls correct url', async () => {
    const { getTaskById } = await import('../taskManagement');
    getTaskById('task-1').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('tasks/task-1'),
      method: 'GET',
    }));
  });

  it('completeTask calls correct url', async () => {
    const { completeTask } = await import('../taskManagement');
    completeTask('task-1', { data: {} } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('tasks/task-1/complete'),
      method: 'POST',
    }));
  });

  it('completeSignTask calls correct url', async () => {
    const { completeSignTask } = await import('../taskManagement');
    completeSignTask('task-1', {} as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('task-1/sign-form'),
      method: 'POST',
    }));
  });

  it('getPendingTasksList calls correct url without processInstanceId', async () => {
    const { getPendingTasksList } = await import('../taskManagement');
    getPendingTasksList({ page: 1 } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('tasks?'),
      method: 'GET',
    }));
  });

  it('getPendingTasksList calls correct url with processInstanceId', async () => {
    const { getPendingTasksList } = await import('../taskManagement');
    getPendingTasksList({ page: 1 } as any, 'instance-1').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('tasks?'),
      method: 'GET',
    }));
  });

  it('getPendingTaskIdsList calls correct url', async () => {
    const { getPendingTaskIdsList } = await import('../taskManagement');
    getPendingTaskIdsList({ page: 1 } as any, 'root-instance').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('tasks/lightweight'),
      method: 'GET',
    }));
  });

  it('saveTask calls correct url', async () => {
    const { saveTask } = await import('../taskManagement');
    saveTask('task-1', { data: {} } as any).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('tasks/task-1/save'),
      method: 'POST',
    }));
  });
});

// ─── serviceManagement ───────────────────────────────────────────────────────
describe('api/serviceManagement', () => {
  it('createApplication calls correct url', async () => {
    const { createApplication } = await import('../serviceManagement/serviceManagement');
    createApplication('service-1', { key: 'value' }).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('services/service-1/applications'),
      method: 'POST',
    }));
  });

  it('submitApplicationStep calls correct url', async () => {
    const { submitApplicationStep } = await import('../serviceManagement/serviceManagement');
    submitApplicationStep('app-1', 'step-1', { key: 'val' }).subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('applications/app-1/steps/step-1/submit'),
      method: 'POST',
    }));
  });

  it('submitApplicationStepWithSign sends data and signature to submit-with-sign', async () => {
    const { submitApplicationStepWithSign } = await import('../serviceManagement/serviceManagement');
    submitApplicationStepWithSign('app-1', 'step-1', { key: 'val' }, 'sig').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('applications/app-1/steps/step-1/submit-with-sign'),
      method: 'POST',
      body: { data: { key: 'val' }, signature: 'sig' },
    }));
  });

  it('getApplicationStepStatus calls correct url', async () => {
    const { getApplicationStepStatus } = await import('../serviceManagement/serviceManagement');
    getApplicationStepStatus('app-1', 'step-1').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('applications/app-1/steps/step-1'),
      method: 'GET',
    }));
  });

  it('getApplicationDetails calls correct url', async () => {
    const { getApplicationDetails } = await import('../serviceManagement/serviceManagement');
    getApplicationDetails('app-1').subscribe();
    expect(ajaxMock).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('applications/app-1'),
      method: 'GET',
    }));
  });
});
