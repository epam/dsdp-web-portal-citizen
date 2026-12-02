import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Table from 'components/Table';
import { DelegationHistoryTask } from 'api/delegations';
import { dateTimeFormatter } from '#web-components/utils';
import {
  CellComponentProps, ColumnDefinition, FilterParams, ListItem,
} from '#web-components/types/table';
import LocalizedTableCell from 'components/LocalizedTableCell';
import { SERVER_MESSAGES_NS } from '#shared/constants/common';

export interface DelegationHistoryTasksTableProps {
  historyTasks: Array<DelegationHistoryTask & ListItem>;
  filterParams: FilterParams;
  isLoading: boolean;
  delegationId: string;
  onFetch: (filterParams: FilterParams, isInitialRequest?: boolean) => void;
}

export default function DelegationHistoryTasksTable({
  historyTasks,
  filterParams,
  isLoading,
  onFetch,
}: Readonly<DelegationHistoryTasksTableProps>) {
  const { t, i18n } = useTranslation('pages');

  const columnDefinitions: ColumnDefinition[] = [
    {
      title: t('delegations.appLog.historyTasks.columns.service'),
      property: 'processDefinitionName',
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: t('delegations.appLog.historyTasks.columns.serviceId'),
      property: 'businessKey',
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: t('delegations.appLog.historyTasks.columns.startDate'),
      property: 'startTime',
      formatter: (listItem: ListItem) => dateTimeFormatter(listItem, 'startTime', i18n.language),
    },
    {
      title: t('delegations.appLog.historyTasks.columns.endDate'),
      property: 'endTime',
      formatter: (listItem: ListItem) => dateTimeFormatter(listItem, 'endTime', i18n.language),
    },
    {
      title: t('delegations.appLog.historyTasks.columns.status'),
      property: 'status',
      sortable: false,
      // eslint-disable-next-line react/no-unstable-nested-components
      Component: ({ item }: CellComponentProps) => {
        const { status } = item as DelegationHistoryTask;
        if (!status) return null;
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
      list={historyTasks}
      order={filterParams.order}
      orderField={filterParams.orderField}
      emptyPlaceholder={t('delegations.appLog.historyTasks.emptyPlaceholderEnded')}
      hideEmptyPlaceholder={isLoading}
      onFilterChange={handleFilterChange}
      pagination={{
        page: filterParams.page,
        rowsPerPage: filterParams.rowsPerPage,
      }}
    />
  );
}
