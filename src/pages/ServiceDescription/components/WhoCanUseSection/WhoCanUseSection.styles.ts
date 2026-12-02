import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ spacing2 }: Theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
  },
  subSections: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
  },
}));
