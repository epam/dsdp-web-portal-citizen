import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors, spacing }: Theme) => createStyles({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(1),
    color: colors.text.primary,
  },
});

export default styles;
