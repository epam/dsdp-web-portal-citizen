import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing }: Theme) => createStyles({
  menu: {
    padding: spacing(3, 0),
    '&:before': {
      borderTop: undefined,
    },
  },
  mobileName: {
    margin: spacing(0),
  },
  mb4: {
    marginBottom: spacing(0),
  },
  activatorIcon: {
    marginLeft: 'auto',
  },
});

export default styles;
