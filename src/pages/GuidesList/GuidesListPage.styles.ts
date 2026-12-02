import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  titleRow: {
    marginBottom: spacing(10),
  },
  tabs: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    marginBottom: spacing(6),
    [breakpoints.down('tabletS')]: {
      gap: spacing(5),
      padding: spacing(2, 0),
      overflowX: 'auto',
    },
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
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: spacing(3),
    [breakpoints.down('tabletL')]: {
      gridTemplateColumns: 'repeat(2, 1fr)',
    },
    [breakpoints.down('tabletS')]: {
      gridTemplateColumns: '1fr',
    },
  },
});

export default styles;
