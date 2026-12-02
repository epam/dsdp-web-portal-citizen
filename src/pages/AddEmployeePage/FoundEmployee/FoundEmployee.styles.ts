import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, breakpoints,
}: Theme) => ({
  wrapper: {
    paddingRight: spacing(6),
    [breakpoints.down('tabletS')]: {
      paddingRight: 0,
    },
  },
  container: {
    marginTop: spacing(2),
    marginBottom: spacing(8),
  },
}));
