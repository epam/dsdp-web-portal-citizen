import { FileMetadata, MetadataSearchItem } from '#web-components/components/Form/types';
import { api } from 'api';
import { DOCUMENTS_MANAGEMENT_API_ALPHA, DOCUMENTS_MANAGEMENT_API_APPENDIX } from 'constants/baseUrl';
import { isDrdpMode } from '../utils/portalMode';

export const getFilesMetadata = (
  files: MetadataSearchItem[],
  processInstanceId?: string,
  taskId?: string,
) => {
  if (isDrdpMode() && processInstanceId && taskId) {
    return api.post$<FileMetadata[]>(
      `${DOCUMENTS_MANAGEMENT_API_APPENDIX}/${processInstanceId}/${taskId}/search`,
      { documents: files },
    );
  }

  return api.post$<FileMetadata[]>(
    `${DOCUMENTS_MANAGEMENT_API_ALPHA}/search`,
    { documents: files.map(({ id }) => id) },
  );
};
