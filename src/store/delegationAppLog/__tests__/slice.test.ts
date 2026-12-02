import { describe, it, expect } from 'vitest';
import { Order } from '#web-components/types/table';
import { DelegationHistoryTask, DelegationProcessInstance } from 'api/delegations';
import reducer, {
  DelegationAppLogState,
  getDelegationProcessInstancesSuccess,
  getDelegationHistoryTasksSuccess,
  getDelegationAppLogClean,
} from '../slice';

const mockFilterParams = {
  page: 0,
  rowsPerPage: 10,
  order: Order.desc,
  orderField: 'startTime',
};

const mockProcessInstance: DelegationProcessInstance = {
  processInstanceId: 'pi-1',
  superProcessInstanceId: 'spi-1',
  processDefinitionId: 'pd-1',
  processDefinitionKey: 'myProcess',
  processDefinitionName: 'My Process',
  businessKey: 'bk-1',
  startTime: '2021-01-01T00:00:00Z',
  startUserId: 'john.doe',
  status: { code: 'InProgress', title: 'In Progress' },
};

const mockHistoryTask: DelegationHistoryTask = {
  activityInstanceId: 'ai-1',
  taskDefinitionKey: 'task1',
  taskDefinitionName: 'First task',
  processInstanceId: 'pi-1',
  processDefinitionId: 'pd-1',
  processDefinitionKey: 'myProcess',
  processDefinitionName: 'My Process',
  startTime: '2021-04-01T09:00:00Z',
  endTime: '2021-04-01T12:00:00Z',
  assignee: 'john.doe',
};

const initialState: DelegationAppLogState = {
  processInstances: {
    list: [],
    filterParams: { page: 0, rowsPerPage: 10, order: Order.desc, orderField: 'startTime' },
  },
  historyTasks: {
    list: [],
    filterParams: { page: 0, rowsPerPage: 10, order: Order.desc, orderField: 'startTime' },
  },
};

describe('delegationAppLog slice', () => {
  it('returns initial state', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  describe('getDelegationProcessInstancesSuccess', () => {
    it('stores list and filterParams', () => {
      const next = reducer(
        initialState,
        getDelegationProcessInstancesSuccess({ list: [mockProcessInstance], filterParams: mockFilterParams }),
      );
      expect(next.processInstances.list).toEqual([mockProcessInstance]);
      expect(next.processInstances.filterParams).toEqual(mockFilterParams);
    });

    it('replaces a previous list', () => {
      const prev: DelegationAppLogState = {
        ...initialState,
        processInstances: { list: [mockProcessInstance], filterParams: mockFilterParams },
      };
      const next = reducer(
        prev,
        getDelegationProcessInstancesSuccess({ list: [], filterParams: mockFilterParams }),
      );
      expect(next.processInstances.list).toEqual([]);
    });

    it('does not affect historyTasks', () => {
      const prev: DelegationAppLogState = {
        ...initialState,
        historyTasks: { list: [mockHistoryTask], filterParams: mockFilterParams },
      };
      const next = reducer(
        prev,
        getDelegationProcessInstancesSuccess({ list: [mockProcessInstance], filterParams: mockFilterParams }),
      );
      expect(next.historyTasks.list).toEqual([mockHistoryTask]);
    });
  });

  describe('getDelegationHistoryTasksSuccess', () => {
    it('stores list and filterParams', () => {
      const next = reducer(
        initialState,
        getDelegationHistoryTasksSuccess({ list: [mockHistoryTask], filterParams: mockFilterParams }),
      );
      expect(next.historyTasks.list).toEqual([mockHistoryTask]);
      expect(next.historyTasks.filterParams).toEqual(mockFilterParams);
    });

    it('replaces a previous list', () => {
      const prev: DelegationAppLogState = {
        ...initialState,
        historyTasks: { list: [mockHistoryTask], filterParams: mockFilterParams },
      };
      const next = reducer(
        prev,
        getDelegationHistoryTasksSuccess({ list: [], filterParams: mockFilterParams }),
      );
      expect(next.historyTasks.list).toEqual([]);
    });

    it('does not affect processInstances', () => {
      const prev: DelegationAppLogState = {
        ...initialState,
        processInstances: { list: [mockProcessInstance], filterParams: mockFilterParams },
      };
      const next = reducer(
        prev,
        getDelegationHistoryTasksSuccess({ list: [mockHistoryTask], filterParams: mockFilterParams }),
      );
      expect(next.processInstances.list).toEqual([mockProcessInstance]);
    });
  });

  describe('getDelegationAppLogClean', () => {
    it('resets both lists to initial state', () => {
      const populated: DelegationAppLogState = {
        processInstances: { list: [mockProcessInstance], filterParams: mockFilterParams },
        historyTasks: { list: [mockHistoryTask], filterParams: mockFilterParams },
      };
      const next = reducer(populated, getDelegationAppLogClean());
      expect(next.processInstances.list).toEqual([]);
      expect(next.historyTasks.list).toEqual([]);
    });

    it('resets filterParams to defaults', () => {
      const populated: DelegationAppLogState = {
        processInstances: {
          list: [],
          filterParams: { page: 3, rowsPerPage: 50, order: Order.asc, orderField: 'endTime' },
        },
        historyTasks: {
          list: [],
          filterParams: { page: 2, rowsPerPage: 25, order: Order.asc, orderField: 'endTime' },
        },
      };
      const next = reducer(populated, getDelegationAppLogClean());
      expect(next).toEqual(initialState);
    });
  });
});