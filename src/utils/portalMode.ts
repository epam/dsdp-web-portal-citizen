export const PORTAL_MODE = {
  drdp: 'drdp',
  dsdp: 'dsdp',
} as const;

// In drdp mode digital-document-service is reached through the legacy
// /documents/{processInstanceId}/{taskId}/... endpoints, which store files
// under the `process/{processInstanceId}/{fileId}` ceph key.
// Any other mode (or no mode at all) keeps the /documents/v1alpha endpoints.
export const isDrdpMode = (): boolean => ENVIRONMENT_VARIABLES?.mode === PORTAL_MODE.drdp;
