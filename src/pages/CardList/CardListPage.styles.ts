import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  root: {
    marginTop: spacing(4),
  },
  card: {
    minHeight: spacing(22),
    marginBottom: spacing(3),
    [breakpoints.down('tabletL')]: {
      marginBottom: 0,
    },
  },
  cardsContainer: {
    [breakpoints.down('tabletL')]: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: spacing(3),
    },
    [breakpoints.down('tabletS')]: {
      display: 'grid',
      gridTemplateColumns: '1fr',
    },
  },
  rootHorizontalMobile: {
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
    },
  },
});

export default styles;
