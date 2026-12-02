import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { portalRender, screen } from '#shared/utils/testUtils';
import { DelegationProcessInstance } from 'api/delegations';
import { ListItem } from '#web-components/types/table';
import DelegationProcessInstancesTable from '../DelegationProcessInstancesTable';

const mockOnFetch = vi.fn();

const defaultFilterParams = {
  page: 0,
  rowsPerPage: 10,
  order: 'desc' as const,
  orderField: 'startTime',
};

const mockProcessInstances: Array<DelegationProcessInstance & ListItem> = [
  {
    processInstanceId: 'pi-1',
    superProcessInstanceId: 'spi-1',
    processDefinitionId: 'pd-1',
    processDefinitionKey: 'myProcess',
    processDefinitionName: 'My Process',
    businessKey: 'bk-1',
    startTime: '2021-01-01T00:00:00Z',
    startUserId: 'john.doe',
    status: { code: 'InProgress', title: 'In Progress' },
  },
  {
    processInstanceId: 'pi-2',
    superProcessInstanceId: 'spi-2',
    processDefinitionId: 'pd-2',
    processDefinitionKey: 'anotherProcess',
    processDefinitionName: 'Another Process',
    businessKey: 'bk-2',
    startTime: '2021-02-01T00:00:00Z',
    startUserId: 'jane.doe',
    status: { code: 'Completed', title: 'Completed' },
  },
];

describe('DelegationProcessInstancesTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders column headers', () => {
    portalRender(
      <DelegationProcessInstancesTable
        processInstances={[]}
        filterParams={defaultFilterParams}
        isLoading={false}
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(screen.getByText('delegations.appLog.processInstances.columns.service')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.processInstances.columns.serviceId')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.processInstances.columns.startDate')).toBeInTheDocument();
    expect(screen.getByText('delegations.appLog.processInstances.columns.status')).toBeInTheDocument();
  });

  it('renders process instance rows', () => {
    portalRender(
      <DelegationProcessInstancesTable
        processInstances={mockProcessInstances}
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
      <DelegationProcessInstancesTable
        processInstances={[]}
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
      <DelegationProcessInstancesTable
        processInstances={[]}
        filterParams={defaultFilterParams}
        isLoading={false}
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(
      screen.getByText('delegations.appLog.processInstances.emptyPlaceholderActive'),
    ).toBeInTheDocument();
  });

  it('hides empty placeholder while loading', () => {
    portalRender(
      <DelegationProcessInstancesTable
        processInstances={[]}
        filterParams={defaultFilterParams}
        isLoading
        delegationId="del-1"
        onFetch={mockOnFetch}
      />,
    );

    expect(
      screen.queryByText('delegations.appLog.processInstances.emptyPlaceholderActive'),
    ).not.toBeInTheDocument();
  });
});
