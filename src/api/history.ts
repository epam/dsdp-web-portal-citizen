import { api } from 'api';
import { HISTORY_API_APPENDIX } from 'constants/baseUrl';
import { ENTITIES } from 'constants/entities';
import { HistoryFilterOptions } from '#shared/types/common';
import { buildURLQuery } from '#shared/utils/apiHelpers';
import { ProcessInstanceHistoryListItem } from '#shared/types/processInstance';

export const getProcessInstancesHistory = (requestParams: HistoryFilterOptions) => {
  const urlQuery = buildURLQuery(requestParams);
  return api.get$<ProcessInstanceHistoryListItem[]>(
    `${HISTORY_API_APPENDIX}/${ENTITIES.PROCESS_INSTANCE_PLURAL}?${urlQuery}`,
  );
};
