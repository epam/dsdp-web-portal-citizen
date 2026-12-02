import React, { Component } from 'react';
import { WithTranslation } from 'react-i18next';
import Table from 'components/Table';
import { ProcessInstanceListItem, ProcessInstanceStatusCode } from '#shared/types/processInstance';
import { dateTimeFormatter } from '#web-components/utils';
import { ColumnDefinition, FilterParams, ListItem } from '#web-components/types/table';

import { SERVER_MESSAGES_NS } from '#shared/constants/common';
import LocalizedTableCell from 'components/LocalizedTableCell';
import { memoize } from 'lodash';
import ActiveProcessInstanceTableAction from '../ActiveProcessInstanceTableAction';

interface Props extends WithTranslation {
  processInstances: Array<ProcessInstanceListItem & ListItem>;
  getProcessInstances: (filterParams: FilterParams, isInitialRequest?: boolean) => void;
  filterParams: FilterParams,
  isLoadingProcess: boolean;
}

class ActiveProcessInstanceTable extends Component<Props> {
  // eslint-disable-next-line react/sort-comp
  localizedDateFormatter = (prop: string) => (listItem: ListItem) => dateTimeFormatter(
    listItem,
    prop,
    this.props.i18n.language,
  );

  columnDefinitions = memoize((_lang: string): ColumnDefinition[] => [
    {
      title: this.props.t('processInstances.components.table.columns.name'),
      property: 'processDefinitionName',
      width: 512,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('processInstances.components.table.columns.businessKey'),
      property: 'businessKey',
      width: 512,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('processInstances.components.table.columns.startDateTime'),
      property: 'startTime',
      formatter: this.localizedDateFormatter('startTime'),
      width: '234px',
    },
    {
      title: this.props.t('processInstances.components.table.columns.status'),
      property: 'status', // used only for x-path
      width: 400,
      sortable: false,
      // TODO: Declare this component outside parent component "ActiveProcessInstanceTable" or memoize it.
      //  If you want to allow component creation in props, set allowAsProps option to true
      // eslint-disable-next-line react/no-unstable-nested-components
      Component: (props) => {
        const { item } = props;
        const { status, processInstanceId } = item as ProcessInstanceListItem;
        const isPendingStatus = status.code === ProcessInstanceStatusCode.PENDING;
        return isPendingStatus
          ? <ActiveProcessInstanceTableAction processInstanceId={processInstanceId} />
          // eslint-disable-next-line react/jsx-no-useless-fragment
          : <>{this.props.i18n.t(`${SERVER_MESSAGES_NS}:${status.title}`)}</>;
      },
    },
  ]);

  componentDidMount() {
    const { getProcessInstances, filterParams } = this.props;
    getProcessInstances(filterParams, true);
  }

  handleFilterChange = (filterParams: FilterParams) => {
    const { getProcessInstances } = this.props;
    getProcessInstances(filterParams, false);
  };

  render() {
    const {
      processInstances,
      filterParams: {
        page,
        rowsPerPage,
        order,
        orderField,
      },
      isLoadingProcess,
      t,
      i18n,
    } = this.props;

    return (
      <Table
        columnDefinitions={this.columnDefinitions(i18n.language)}
        list={processInstances}
        order={order}
        orderField={orderField}
        emptyPlaceholder={t('processInstances.components.table.emptyPlaceholderActive')}
        hideEmptyPlaceholder={isLoadingProcess}
        onFilterChange={this.handleFilterChange}
        pagination={{
          page,
          rowsPerPage,
        }}
      />
    );
  }
}

export default ActiveProcessInstanceTable;
