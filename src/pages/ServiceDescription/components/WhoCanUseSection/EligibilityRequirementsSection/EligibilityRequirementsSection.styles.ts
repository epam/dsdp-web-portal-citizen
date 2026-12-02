import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ colors, spacing, spacing2 }: Theme) => ({
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
    marginTop: spacing2(2),
  },
  item: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing(2),
  },
  icon: {
    flexShrink: 0,
    color: colors.icon.accent,
  },
  seeMoreButton: {
    marginTop: spacing(3),
  },
  collapseWrapperInner: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
  },
}));
