import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Table from 'components/Table';
import { DelegationProcessInstance } from 'api/delegations';
import { dateTimeFormatter } from '#web-components/utils';
import {
  CellComponentProps, ColumnDefinition, FilterParams, ListItem,
} from '#web-components/types/table';
import { SERVER_MESSAGES_NS } from '#shared/constants/common';
import LocalizedTableCell from 'components/LocalizedTableCell';

export interface DelegationProcessInstancesTableProps {
  processInstances: Array<DelegationProcessInstance & ListItem>;
  filterParams: FilterParams;
  isLoading: boolean;
  delegationId: string;
  onFetch: (filterParams: FilterParams, isInitialRequest?: boolean) => void;
}

export default function DelegationProcessInstancesTable({
  processInstances,
  filterParams,
  isLoading,
  onFetch,
}: Readonly<DelegationProcessInstancesTableProps>) {
  const { t, i18n } = useTranslation('pages');

  const columnDefinitions: ColumnDefinition[] = [
    {
      title: t('delegations.appLog.processInstances.columns.service'),
      property: 'processDefinitionName',
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: t('delegations.appLog.processInstances.columns.serviceId'),
      property: 'businessKey',
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: t('delegations.appLog.processInstances.columns.startDate'),
      property: 'startTime',
      formatter: (listItem: ListItem) => dateTimeFormatter(listItem, 'startTime', i18n.language),
    },
    {
      title: t('delegations.appLog.processInstances.columns.status'),
      property: 'status',
      sortable: false,
      // eslint-disable-next-line react/no-unstable-nested-components
      Component: ({ item }: CellComponentProps) => {
        const { status } = item as DelegationProcessInstance;
        return <>{i18n.t(`${SERVER_MESSAGES_NS}:${status.title}`)}</>;
      },
    },
  ];

  useEffect(() => {
    onFetch(filterParams, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = useCallback((params: FilterParams) => {
    onFetch(params, false);
  }, [onFetch]);

  return (
    <Table
      columnDefinitions={columnDefinitions}
      list={processInstances}
      order={filterParams.order}
      orderField={filterParams.orderField}
      emptyPlaceholder={t('delegations.appLog.processInstances.emptyPlaceholderActive')}
      hideEmptyPlaceholder={isLoading}
      onFilterChange={handleFilterChange}
      pagination={{
        page: filterParams.page,
        rowsPerPage: filterParams.rowsPerPage,
      }}
    />
  );
}
