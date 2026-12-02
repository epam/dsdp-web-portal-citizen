import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  buttonContainer: {
    display: 'flex',
    marginTop: spacing(10),
    '& > *': {
      marginRight: spacing(3),
    },
  },
  root: {
    marginTop: spacing(6),
    [breakpoints.down('tabletL')]: {
      marginTop: spacing(4),
    },
  },
  sidebarTitle: {
    marginBottom: spacing(1) + 4,
  },
});

export default styles;
