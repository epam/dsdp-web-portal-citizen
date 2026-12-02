import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, spacing2, colors, typography, breakpoints,
}: Theme) => createStyles({
  container: {
    maxWidth: spacing(205.5), // 1233px, the 1232px design content width
    margin: '0 auto',
    padding: spacing2(6, 0, 5),
    boxSizing: 'border-box',
    [breakpoints.down('desktopS')]: {
      padding: `${spacing2(6)}px ${spacing(6)}px ${spacing2(5)}px`,
    },
    [breakpoints.down('tabletL')]: {
      padding: spacing2(6, 3, 5),
    },
    [breakpoints.down('tabletS')]: {
      padding: spacing2(6, 2, 5),
    },
  },
  title: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    marginBottom: spacing2(2),
  },
  description: {
    maxWidth: spacing2(118.5),
    [breakpoints.down('tabletL')]: {
      maxWidth: 'none',
    },
  },
  line: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: spacing2(1),
    [breakpoints.down('tabletL')]: {
      columnGap: 0,
    },
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
    },
  },
  // the accent sentence uses the medium weight of the same landing H1
  accent: {
    '&&': {
      fontFamily: typography.h1LandingMedium?.fontFamily,
    },
  },
  titleGradient: {
    background: colors.text.highlight,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
});

export default styles;
