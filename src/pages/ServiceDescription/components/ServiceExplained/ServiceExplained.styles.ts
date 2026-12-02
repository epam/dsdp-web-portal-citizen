import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ spacing2 }: Theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1),
    // paragraphs sit closer than the default Markdown rhythm, with no trailing gap
    '& p': {
      marginBottom: spacing2(1.25),
    },
    '& p:last-child': {
      marginBottom: 0,
    },
  },
}));
