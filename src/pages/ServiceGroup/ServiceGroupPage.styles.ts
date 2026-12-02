import { createStyles, Theme } from '@material-ui/core';
import { pageGlowStyles } from 'styles/shared';

const styles = ({ spacing2, breakpoints }: Theme) => createStyles({
  publicLayoutRoot: pageGlowStyles({ breakpoints }),
  titleRow: {
    marginBottom: spacing2(6),
  },
  // keeps the title row as tall as the real heading
  titleSkeleton: {
    margin: spacing2(1.25, 0),
  },
  serviceList: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(5),
    paddingBottom: spacing2(8.5),
    // tablet frame: two columns, mobile frame: one
    [breakpoints.down('tabletL')]: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing2(3),
      '& > *': {
        flex: `0 0 calc(50% - ${spacing2(1.5)}px)`,
      },
    },
    [breakpoints.down('tabletS')]: {
      '& > *': { flex: '0 0 100%' },
    },
  },
});

export default styles;
