import { createStyles, Theme } from '@material-ui/core';
import glowDesktop from 'assets/bg-glow-use-cases.svg';
import glowTablet from 'assets/bg-glow-use-cases-tablet.svg';
import { sectionInner } from '../../HomePage.styles';

const styles = ({
  spacing, spacing2, breakpoints, colors,
}: Theme) => createStyles({
  section: {
    ...sectionInner({ spacing, spacing2, breakpoints }),
    position: 'relative',
  },
  // decorative blurred glow exported from Figma; the SVGs carry a 250px blur bleed around the layer box
  glow: {
    position: 'absolute',
    pointerEvents: 'none',
    zIndex: -1,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
    width: 1903,
    height: 1326,
    left: 551,
    top: -451,
    backgroundImage: `url("${glowDesktop}")`,
    [breakpoints.down('tabletL')]: {
      width: 671,
      height: 1326,
      left: 122,
      backgroundImage: `url("${glowTablet}")`,
    },
    // the mobile frame keeps the desktop glow 654px to the right, i.e. outside the 320px screen
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  root: {
  },
  sectionHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    whiteSpace: 'pre-line',
    marginBottom: spacing2(4),
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
    margin: 0,
    paddingLeft: spacing(3),
    listStyleType: 'disc',
  },
  item: {
    color: colors.text.primary,
  },
  itemTitle: {
    margin: 0,
  },
  itemDescription: {
    margin: 0,
    marginTop: spacing2(0.25),
    color: colors.text.primary,
    whiteSpace: 'pre-line',
  },
  ctaWrapper: {
    display: 'flex',
    justifyContent: 'flex-start',
    marginTop: spacing2(4),
  },
});

export default styles;
