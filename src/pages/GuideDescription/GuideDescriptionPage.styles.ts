import { Theme, createStyles } from '@material-ui/core';

export default ({ spacing, breakpoints }: Theme) => createStyles({
  twoColumnRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(4),
    marginTop: spacing(4),
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
    },
  },
  mainColumn: {
    maxWidth: '100%',
    flex: 1,
    minWidth: 0,
  },
  sidebar: {
    width: spacing(56),
    flexShrink: 0,
    position: 'sticky' as const,
    top: spacing(3),
    alignSelf: 'flex-start',
    [breakpoints.down('tabletL')]: {
      position: 'static' as const,
      width: '100%',
      order: -1,
    },
  },
  mainContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(6),
    marginTop: spacing(4),
  },
});
