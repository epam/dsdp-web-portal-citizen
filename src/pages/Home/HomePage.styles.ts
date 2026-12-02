import { createStyles, makeStyles, Theme } from '@material-ui/core';
import glowHeroDesktop from 'assets/bg-glow-hero.svg';
import glowHeroTablet from 'assets/bg-glow-hero-tablet.svg';
import glowHeroMobile from 'assets/bg-glow-hero-mobile.svg';

type SectionTheme = Pick<Theme, 'spacing' | 'spacing2' | 'breakpoints'>;

// content frame shared by the home sections: centered, with side margins that follow the header
export const sectionInner = ({ spacing, spacing2, breakpoints }: SectionTheme) => ({
  maxWidth: spacing(205.5), // 1233px, the 1232px design content width
  margin: '0 auto',
  padding: spacing(7.5, 0),
  // side margins follow the header: 36px, then Figma's 24px on tablet and 16px on mobile
  [breakpoints.down('desktopS')]: {
    padding: `${spacing(7.5)}px ${spacing(6)}px`,
  },
  [breakpoints.down('tabletL')]: {
    padding: `${spacing(7.5)}px ${spacing2(3)}px`,
  },
  [breakpoints.down('tabletS')]: {
    padding: `${spacing(7.5)}px ${spacing2(2)}px`,
  },
});

const styles = ({ spacing, spacing2, breakpoints }: Theme) => createStyles({
  // clip (not hidden) avoids creating a scroll container; isolation lets bg images sit behind content
  layoutRoot: {
    position: 'relative',
    overflowX: 'clip',
    isolation: 'isolate',
  },
  // decorative blurred glows exported from Figma (desktop, tablet and mobile frames each have their own);
  // the SVGs carry a 250px blur bleed around the layer boxes, and stretch to the sizes below
  glow: {
    position: 'absolute',
    pointerEvents: 'none',
    zIndex: -1,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
  },
  // desktop: anchored to the centered 1232px content frame (538px right of its left edge, minus the bleed)
  glowHero: {
    width: 1525,
    height: 1678,
    left: 'calc(50% - 78px)',
    top: -56,
    backgroundImage: `url("${glowHeroDesktop}")`,
    [breakpoints.down('tabletL')]: {
      width: 862,
      height: 916,
      left: 324,
      top: -162,
      backgroundImage: `url("${glowHeroTablet}")`,
    },
    [breakpoints.down('tabletS')]: {
      left: -124,
      backgroundImage: `url("${glowHeroMobile}")`,
    },
  },
  section: sectionInner({ spacing, spacing2, breakpoints }),
  // the FAQ and the tech stack side by side, one below the other on tablet and mobile
  row: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(8),
    // 128px from the content to the footer: the section's own bottom padding plus the rest
    paddingBottom: spacing2(16) - spacing(7.5),
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
    '& > *': {
      flex: '1 1 0',
      minWidth: 0,
    },
  },
});

export const useStyles = makeStyles(styles, { name: 'Home' });

export default styles;
