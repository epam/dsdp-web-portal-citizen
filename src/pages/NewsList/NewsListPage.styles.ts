import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  titleRow: {
    marginBottom: spacing(10),
  },
  contentArea: {
    display: 'flex',
    flexDirection: 'column',
  },
  featuredSection: {
    marginBottom: spacing(3),
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: spacing(3),
    [breakpoints.down('tabletS')]: {
      gridTemplateColumns: '1fr',
    },
  },
});

export default styles;
