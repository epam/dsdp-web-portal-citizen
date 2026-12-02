import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ spacing }: Theme) => ({
  container: {
    marginTop: spacing(10),
  },
  img: {
    width: spacing(16),
    height: spacing(16),
    objectFit: 'contain',
    marginBottom: spacing(2),
  },
  text: {
    marginTop: spacing(2),
  },
  button: {
    marginTop: spacing(10),
  },
}));
