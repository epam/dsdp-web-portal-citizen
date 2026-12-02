import { createStyles, Theme } from '@material-ui/core';

const MEDIA_SIZE = { desktop: [702, 568], compact: [417, 337] };

const styles = ({
  spacing, spacing2, breakpoints,
}: Theme) => createStyles({
  // Figma spacing: 48px around the hero row
  section: {
    maxWidth: spacing(205.5),
    margin: '0 auto',
    padding: spacing2(6, 0),
    boxSizing: 'border-box',
    [breakpoints.down('desktopS')]: {
      padding: `${spacing2(6)}px ${spacing(6)}px`,
    },
    [breakpoints.down('tabletL')]: {
      padding: spacing2(6, 3),
    },
    [breakpoints.down('tabletS')]: {
      padding: spacing2(6, 2),
    },
  },
  searchBox: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  innerSearchBox: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing2(10),
    width: '100%',
    [breakpoints.down('tabletL')]: {
      gap: spacing2(3),
    },
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
      gap: spacing2(2),
    },
  },
  // the media is larger than its box: desktop shows it overflowing, tablet/mobile clip it to a square
  imageWrapper: {
    position: 'relative',
    flex: '0 0 auto',
    width: spacing2(71.75),
    height: spacing2(42.5),
    [breakpoints.down('tabletL')]: {
      width: spacing2(36),
      height: spacing2(36),
      overflow: 'hidden',
    },
    [breakpoints.down('tabletS')]: {
      width: '100%',
    },
  },
  image: {
    position: 'absolute',
    display: 'block',
    // the media has an off-white background; multiply lets the page gradient show through
    mixBlendMode: 'multiply',
    width: MEDIA_SIZE.desktop[0],
    height: MEDIA_SIZE.desktop[1],
    maxWidth: 'none',
    objectFit: 'cover',
    left: -64,
    top: -95,
    [breakpoints.down('tabletL')]: {
      width: MEDIA_SIZE.compact[0],
      height: MEDIA_SIZE.compact[1],
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
    },
  },
  heroContent: {
    flex: '1 1 0',
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  searchBoxDescription: {
    marginTop: spacing2(2),
  },
  ctaButton: {
    marginTop: spacing2(5),
  },
  ctaIcon: {
    marginLeft: spacing2(1),
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  title: {
    textAlign: 'left',
    whiteSpace: 'pre-line',
  },
});

export default styles;
