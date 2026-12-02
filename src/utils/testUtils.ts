export const getCommonReduxMockState = (specificState: Record<string, unknown>) => ({
  asyncAction: {
    asyncActionMap: {},
  },
  cmsContent: {
    footerData: null,
  },
  currentUser: {},
  ...specificState,
});
