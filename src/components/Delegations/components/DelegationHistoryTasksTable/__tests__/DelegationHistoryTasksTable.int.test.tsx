import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { portalRender, screen } from '#shared/utils/testUtils';
import { DelegationHistoryTask } from 'api/delegations';
import { ListItem } from '#web-components/types/table';
import DelegationHistoryTasksTable from '../DelegationHistoryTasksTable';

const mockOnFetch = vi.fn();

const defaultFilterParams = {
  page: 0,
  rowsPerPage: 10,
  order: 'desc' as const,
  orderField: 'startTime',
};

const mockHistoryTasks: Array<DelegationHistoryTask & ListItem> = [
  {
    activityInstanceId: 'ai-1',
    taskDefinitionKey: 'task1',
    taskDefinitionName: 'First task',
    processInstanceId: 'pi-1',
    processDefinitionId: 'pd-1',
    businessKey: 'bk-1',
    processDefinitionKey: 'myProcess',
    processDefinitionName: 'My Process',
    startTime: '2021-04-01T09:00:00Z',
    endTime: '2021-04-01T12:00:00Z',
    assignee: 'john.doe',
    status: { code: 'Completed', title: 'Completed' },
  },
  {
    activityInstanceId: 'ai-2',
    taskDefinitionKey: 'task2',
    taskDefinitionName: 'Second task',
    processInstanceId: 'pi-2',
    processDefinitionId: 'pd-2',
    businessKey: 'bk-2',
    processDefinitionKey: 'anotherProcess',
    processDefinitionName: 'Another Process',
    startTime: '2021-05-01T09:00:00Z',
    endTime: '2021-05-02T10:00:00Z',
    assignee: 'jane.doe',
  },
];

describe('DelegationHistoryTasksTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders column headers', () => {
    portalRender(
      <DelegationHistoryTasksTable
        historyTasks={[]}
        filterParams={defaultFilterParams}
        isLoading={false}
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(screen.getByText('delegations.appLog.historyTasks.columns.service')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.historyTasks.columns.serviceId')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.historyTasks.columns.startDate')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.historyTasks.columns.endDate')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.historyTasks.columns.status')).toBeInTheDocument();
  });

  it('renders history task rows', () => {
    portalRender(
      <DelegationHistoryTasksTable
        historyTasks={mockHistoryTasks}
        filterParams={defaultFilterParams}
        isLoading={false}
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(screen.getByText('My Process')).toBeInTheDocument();
    expect(screen.getByText('bk-1')).toBeInTheDocument();
    expect(screen.getByText('Another Process')).toBeInTheDocument();
    expect(screen.getByText('bk-2')).toBeInTheDocument();
  });

  it('calls onFetch with filterParams and isInitialRequest=true on mount', () => {
    portalRender(
      <DelegationHistoryTasksTable
        historyTasks={[]}
        filterParams={defaultFilterParams}
        isLoading={false}
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(mockOnFetch).toHaveBeenCalledTimes(1);
    expect(mockOnFetch).toHaveBeenCalledWith(defaultFilterParams, true);
  });

  it('shows empty placeholder when list is empty and not loading', () => {
    portalRender(
      <DelegationHistoryTasksTable
        historyTasks={[]}
        filterParams={defaultFilterParams}
        isLoading={false}
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(
      screen.getByText('delegations.appLog.historyTasks.emptyPlaceholderEnded'),
    ).toBeInTheDocument();
  });

  it('hides empty placeholder while loading', () => {
    portalRender(
      <DelegationHistoryTasksTable
        historyTasks={[]}
        filterParams={defaultFilterParams}
        isLoading
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(
      screen.queryByText('delegations.appLog.historyTasks.emptyPlaceholderEnded'),
    ).not.toBeInTheDocument();
  });
});
