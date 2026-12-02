import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  borders, breakpoints, colors, spacing, spacing2,
}: Theme) => ({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: spacing2(2),
    marginTop: spacing2(2),
    [breakpoints.up('tabletL')]: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
    },
  },
  tag: {
    borderRadius: borders.radiusZero,
    border: `1px solid ${colors.layout.divider300}`,
    backgroundColor: colors.layout.backgroundTertiary,
    padding: spacing(4),
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing2(1.5),
    boxSizing: 'border-box',
  },
  icon: {
    flexShrink: 0,
    color: colors.icon.accent,
  },
}));
