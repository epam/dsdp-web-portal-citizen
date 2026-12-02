import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors }: Theme) => createStyles({
  root: {
    maxWidth: spacing(70),
    margin: '0 auto',
    textAlign: 'center',
    whiteSpace: 'pre-line',
    // marginBottom: spacing(8),
  },
  description: {
    color: colors.text.secondary,
    whiteSpace: 'pre-line',
  },
  title: {
    marginBottom: spacing(1),
  },
  category: {
    marginBottom: spacing(2),
  },
});

export default styles;
