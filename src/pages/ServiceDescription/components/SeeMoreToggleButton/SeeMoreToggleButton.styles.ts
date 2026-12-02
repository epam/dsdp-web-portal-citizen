import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ colors, spacing }: Theme) => ({
  link: {
    alignSelf: 'flex-start',
    color: colors.text.primary,
    '&:hover': {
      color: colors.text.accent,
    },
  },
  root: {
    '& .MuiButton-root': {
      padding: 0,
    },
    '& .MuiButton-label': {
      fontSize: 16,
      fontWeight: 600,
      gap: spacing(1),
    },
    '& .MuiButton-endIcon': {
      marginLeft: 0,
    },
  },
}));
