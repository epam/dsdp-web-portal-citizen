import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors, breakpoints,
}: Theme) => ({
  container: {
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: spacing(3),
    padding: spacing(4),
    backgroundColor: colors.layout.backgroundPrimary,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(4),
  },
  infoBlock: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: spacing(8),
    rowGap: spacing(4),
  },
  infoBlockItem: {
    gap: spacing(1),
  },
  addSetButtonHeader: {
    display: 'block',
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  addSetButtonFooter: {
    display: 'none',
    [breakpoints.down('tabletS')]: {
      display: 'block',
      marginTop: spacing(4),
    },
  },
}));
