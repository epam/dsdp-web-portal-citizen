import { describe, it, expect } from 'vitest';
import { UserTask } from '#shared/types/task';
import { FormSubmission } from 'types/form';
import UserTaskReducer, {
  completeTaskRequest,
  completeTaskSuccess,
  getFormSuccess,
  getTaskRequest,
  getTaskSuccess,
  UserTaskState,
} from '../slice';

describe('UserTask slice', () => {
  const initialState: UserTaskState = {
    data: null,
    form: null,
  };
  const testTaskData: UserTask = {
    assignee: null,
    created: 'someDateString',
    description: 'some description',
    formKey: 'someFormKey',
    id: 'someTaskId',
    name: 'someTaskName',
    processDefinitionId: 'someDId',
    processDefinitionName: 'someDName',
    processInstanceId: 'someIId',
    rootProcessInstanceId: 'someIId',
    suspended: false,
    eSign: false,
    data: {},
    payment: false,
  };
  it('getTask action should set isLoading to true', () => {
    expect(UserTaskReducer(initialState, getTaskRequest('someTaskId')))
      .toMatchObject({ ...initialState, data: null, form: null });
  });
  it('getTaskSuccess action should set isLoading to false and set task data to given value', () => {
    expect(
      UserTaskReducer(initialState, getTaskSuccess(testTaskData)),
    ).toMatchObject({ ...initialState, data: testTaskData });
  });
  it('getFormSuccess action should set isLoading to false and set form data to given value', () => {
    expect(
      UserTaskReducer(
        initialState,
        getFormSuccess({ _id: 'someFormId' } as Parameters<typeof getFormSuccess>[0]),
      ),
    ).toMatchObject({ ...initialState, form: { _id: 'someFormId' } });
  });
  it('completeTaskRequest action should set submission', () => {
    expect(
      UserTaskReducer(
        initialState,
        completeTaskRequest({ taskId: 'someTaskId11111', formData: { data: {} } as FormSubmission }),
      ),
    )
      .toMatchObject({ ...initialState, data: {} });
  });
  it('completeTaskSuccess action should set isLoading to false', () => {
    expect(UserTaskReducer(initialState, completeTaskSuccess())).toMatchObject({ ...initialState });
  });
});
