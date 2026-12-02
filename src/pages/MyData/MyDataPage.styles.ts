import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ spacing, breakpoints }: Theme) => ({
  contentWrapper: {
    marginTop: spacing(4),
  },
  mainContent: {
    [breakpoints.down('tabletL')]: {
      order: 2,
    },
  },
  sidebar: {
    [breakpoints.down('tabletL')]: {
      order: 1,
    },
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(6),
  },
}));
