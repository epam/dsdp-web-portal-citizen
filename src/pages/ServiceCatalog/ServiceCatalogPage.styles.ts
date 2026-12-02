import { createStyles, Theme } from '@material-ui/core';
import { pageGlowStyles } from 'styles/shared';

const styles = ({ spacing2, breakpoints }: Theme) => createStyles({
  '@keyframes fadeIn': {
    from: { opacity: 0, transform: 'translateY(8px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
  },
  publicLayoutRoot: pageGlowStyles({ breakpoints }),
  titleRow: {
    marginBottom: spacing2(6),
  },
  tabsRow: {
    marginBottom: spacing2(5),
  },
  eventList: {
    paddingBottom: spacing2(8.5),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(5),
    animation: '$fadeIn 0.25s ease',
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
  categoryList: {
    paddingBottom: spacing2(8.5),
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: spacing2(5),
    columnGap: spacing2(5),
    animation: '$fadeIn 0.25s ease',
    [breakpoints.down('tabletL')]: {
      gap: spacing2(3),
    },
  },
  providerList: {
    paddingBottom: spacing2(8.5),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(5),
    animation: '$fadeIn 0.25s ease',
    [breakpoints.down('tabletL')]: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing2(3),
    },
  },
});

export default styles;
