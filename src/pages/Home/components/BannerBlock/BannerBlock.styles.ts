import { createStyles, Theme } from '@material-ui/core';
import glowDesktop from 'assets/bg-glow-banner.svg';
import glowTablet from 'assets/bg-glow-banner-tablet.svg';

const styles = ({
  spacing, spacing2, breakpoints, colors,
}: Theme) => createStyles({
  // the banner box sits 80px inside its section
  section: {
    maxWidth: spacing(205.5),
    margin: '0 auto',
    padding: spacing2(10, 0),
    boxSizing: 'border-box',
    [breakpoints.down('desktopS')]: {
      padding: `${spacing2(10)}px ${spacing(6)}px`,
    },
    [breakpoints.down('tabletL')]: {
      padding: spacing2(10, 3),
    },
    [breakpoints.down('tabletS')]: {
      padding: spacing2(10, 2),
    },
  },
  container: {
    position: 'relative',
    isolation: 'isolate',
    overflow: 'clip',
    padding: spacing2(10, 7),
    border: '2px solid',
    borderImageSource: colors.gradients.borderHighlight,
    borderImageSlice: 1,
    backgroundColor: colors.layout.backgroundSecondary,
    [breakpoints.down('tabletL')]: {
      padding: spacing(9.75, 6.75),
    },
  },
  // blurred glow from Figma, clipped by the box; 250px bleed around the layer (1316x874 at (-88, 34) on desktop)
  glow: {
    position: 'absolute',
    zIndex: -1,
    pointerEvents: 'none',
    width: 1816,
    height: 1374,
    left: -338,
    top: -216,
    backgroundImage: `url("${glowDesktop}")`,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
    // tablet frame: a narrower layer (366px wide) stretched from a different asset
    [breakpoints.down('tabletL')]: {
      width: 605,
      left: -143,
      top: -214,
      backgroundImage: `url("${glowTablet}")`,
    },
    // the mobile frame uses the desktop layer again
    [breakpoints.down('tabletS')]: {
      width: 1816,
      left: -338,
      top: -216,
      backgroundImage: `url("${glowDesktop}")`,
    },
  },
  title: {
    width: '100%',
    marginBottom: spacing(3),
  },
  linkButton: {
    '&&': {
      marginTop: spacing(1.125),
      padding: 0,
      flexShrink: 0,
    },
  },
  linkTitle: {
    '&&': {
      marginRight: spacing2(1),
    },
  },
  footer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: spacing2(3),
    },
  },
  poweredLogo: {
    display: 'block',
    height: 'auto',
  },
});

export default styles;
