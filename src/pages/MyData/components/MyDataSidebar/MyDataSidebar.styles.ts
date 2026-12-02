import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ spacing, colors, borders }: Theme) => ({
  wrapper: {
    position: 'sticky',
    top: spacing(5),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    backgroundColor: colors.layout.backgroundPrimary,
    borderRadius: borders.radius2,
    border: `1px solid ${colors.layout.divider300}`,
    padding: spacing(3),
  },
  description: {
    color: colors.text.secondary,
  },
}));
