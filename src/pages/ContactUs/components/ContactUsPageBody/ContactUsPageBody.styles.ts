import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ spacing, breakpoints }: Theme) => ({
  container: {
    marginTop: spacing(10),
    [breakpoints.down('tabletL')]: {
      marginTop: spacing(6),
    },
  },
}));
