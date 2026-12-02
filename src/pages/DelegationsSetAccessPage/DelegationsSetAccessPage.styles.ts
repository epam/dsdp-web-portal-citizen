import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  container: {
    display: 'grid',
    paddingRight: spacing(6),
    gap: spacing(6),
    [breakpoints.down('tabletS')]: {
      paddingRight: spacing(0),
    },
  },
});

export default styles;
