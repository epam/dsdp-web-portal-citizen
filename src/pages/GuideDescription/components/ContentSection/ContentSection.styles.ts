import { Theme, createStyles } from '@material-ui/core';

export default ({ spacing }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
  },
});
