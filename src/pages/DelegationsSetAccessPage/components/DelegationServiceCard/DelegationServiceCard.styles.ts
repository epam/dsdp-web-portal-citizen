import { createStyles, Theme } from '@material-ui/core';
import cardSharedStyles from 'components/cardSharedStyles';

export default ({
  spacing, colors, borders, breakpoints, transitions,
}: Theme) => createStyles({
  serviceCard: {
    position: 'relative',
    overflow: 'hidden',
    padding: spacing(4),
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: spacing(3),
  },
  serviceCardGrid: {
    display: 'grid',
    rowGap: spacing(2),
    columnGap: spacing(2),
    gridTemplateColumns: 'auto 1fr',
    gridTemplateAreas: '"sw name" "sw desc" "sw period"',
    [breakpoints.down('tabletS')]: {
      columnGap: 0,
      gridTemplateAreas: '"sw name" "desc desc" "period period"',
    },
  },
  ...cardSharedStyles({
    spacing, colors, borders, breakpoints,
  }),
  switchWrapper: {
    gridArea: 'sw',
    alignSelf: 'start',
    paddingTop: spacing(1),
    [breakpoints.down('tabletS')]: {
      alignSelf: 'center',
      paddingTop: 0,
      paddingRight: spacing(2),
    },
  },
  serviceName: {
    gridArea: 'name',
    alignSelf: 'center',
  },
  serviceNameDisabled: {
    color: colors.text.secondary,
  },
  cardContentText: {
    gridArea: 'desc',
    color: colors.text.secondary,
    [breakpoints.down('tabletS')]: {
      paddingTop: spacing(2),
      borderTop: `1px solid ${colors.layout.divider300}`,
    },
  },
  permissionPeriodContainer: {
    gridArea: 'period',
    display: 'grid',
    gridTemplateAreas: '"title text button"',
    gridTemplateColumns: 'auto 1fr auto',
    columnGap: spacing(2),
    rowGap: spacing(1),
    alignItems: 'center',
    borderTop: `1px solid ${colors.layout.divider300}`,
    overflow: 'hidden',
    maxHeight: 0,
    opacity: 0,
    paddingTop: 0,
    transition: transitions.create(['opacity', 'max-height', 'padding-top']),
    [breakpoints.down('tabletS')]: {
      gridTemplateAreas: '"title button" "text text"',
      gridTemplateColumns: '1fr auto',
    },
  },
  permissionPeriodContainerVisible: {
    maxHeight: spacing(20),
    opacity: 1,
    paddingTop: spacing(2),
  },
  permissionPeriodTitle: {
    gridArea: 'title',
  },
  permissionPeriodText: {
    gridArea: 'text',
  },
  editButton: {
    gridArea: 'button',
    padding: spacing(0, 0.75),
  },
  bgPatternWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '20%',
    overflow: 'hidden',
    opacity: 0,
    transition: transitions.create('opacity'),
  },
  bgPatternWrapperVisible: {
    opacity: 1,
  },
});
