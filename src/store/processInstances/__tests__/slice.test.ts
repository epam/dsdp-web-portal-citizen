import { describe, it, expect } from 'vitest';
import { ProcessInstanceListItem, ProcessInstanceStatusCode } from '#shared/types/processInstance';
import { Order } from '#web-components/types/table';

import ProcessInstancesReducer, { getProcessInstancesSuccess, ProcessInstancesState } from '../slice';

describe('ProcessInstances slice', () => {
  const mockFilterParams = {
    page: 0,
    rowsPerPage: 10,
    order: Order.desc,
    orderField: 'test',
  };
  const initialState: ProcessInstancesState = {
    filterParams: mockFilterParams,
    list: [],
  };
  const testProcessInstance: ProcessInstanceListItem = {
    status: {
      code: ProcessInstanceStatusCode.ACTIVE,
      title: 'title',
    },
    businessKey: 'businessKey',
    processDefinitionId: 'processDefinitionId',
    processDefinitionKey: 'processDefinitionKey',
    processDefinitionName: 'processDefinitionName',
    processInstanceId: 'processInstanceId',
    superProcessInstanceId: 'superProcessInstanceId',
    startTime: 'startTime',
    startUserId: 'startUserId',
  };

  it('getProcessInstancesSuccess action should set isLoading to false and set list to given value', () => {
    expect(
      ProcessInstancesReducer(initialState, getProcessInstancesSuccess({
        list: [testProcessInstance],
        filterParams: mockFilterParams,
      })),
    )
      .toMatchObject({ ...initialState, list: [testProcessInstance] });
  });
});
