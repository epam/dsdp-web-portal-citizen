import { createStyles, Theme } from '@material-ui/core';

const PHASE_ITEM_WIDTH = 278;
const PHASE_ITEM_HEIGHT = 260;
const PHASE_ITEM_TABLET_WIDTH = 620;
const PHASE_ITEM_TABLET_HEIGHT = 152;
const PHASE_ITEM_MOBILE_WIDTH = 238;
// absolutely positioned children are placed against the padding box, inside the card border
const PHASE_ITEM_BORDER_WIDTH = 2;

const styles = ({
  spacing, spacing2, breakpoints, colors, shadow, typography,
}: Theme) => createStyles({
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'start',
    width: PHASE_ITEM_WIDTH,
    height: PHASE_ITEM_HEIGHT,
    [breakpoints.down('desktopS')]: {
      width: PHASE_ITEM_TABLET_WIDTH,
      // the card grows with its text on narrow screens
      height: 'auto',
      minHeight: PHASE_ITEM_TABLET_HEIGHT,
      '&::before': {
        content: '""',
        position: 'absolute',
        left: -16,
        width: 2,
        background: colors.gradients.borderAccent?.replace('90.38deg', '180deg'),
        // reaches over the card border and the gap to the next card so the steps stay connected
        top: -PHASE_ITEM_BORDER_WIDTH,
        bottom: -(spacing(4) + PHASE_ITEM_BORDER_WIDTH),
      },
      '&:first-child::before': {
        top: 'calc(50% + 32px)',
      },
      '&:last-child::before': {
        bottom: 'calc(50% + 32px)',
      },
    },
    [breakpoints.down('tabletS')]: {
      width: PHASE_ITEM_MOBILE_WIDTH,
    },
    border: `${PHASE_ITEM_BORDER_WIDTH}px solid`,
    borderColor: colors.layout.divider300,
    padding: spacing2(4, 3),
    boxSizing: 'border-box',
    gap: spacing2(3),
    background: colors.layout.backgroundSecondary,
    transition: 'box-shadow 0.2s ease',
    '&:hover': { boxShadow: shadow.dropShadow400 },
  },
  // cards of the lower row sit below the badge, so they get extra room above the title
  rootLowered: {
    paddingTop: spacing2(6),
    [breakpoints.down('desktopS')]: {
      paddingTop: spacing2(4),
    },
  },
  stepBadge: {
    position: 'absolute',
    left: 0,
    right: 0,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing(12),
    height: spacing(12),
    // no borders.* token is large enough for a full circle
    borderRadius: '50%',
    border: '2px solid transparent',
    // eslint-disable-next-line max-len
    background: `linear-gradient(${colors.base.white}, ${colors.base.white}) padding-box, ${colors.gradients.borderAccent} border-box`,
    flexShrink: 0,
    [breakpoints.down('desktopS')]: {
      left: -spacing(8),
      right: 'auto',
      margin: 0,
      width: 64,
      height: 64,
    },
  },
  stepBadgeBottom: {
    bottom: -spacing(6),
    [breakpoints.down('desktopS')]: {
      bottom: 'auto',
      top: 'calc(50% - 32px)',
    },
  },
  stepBadgeTop: {
    top: -spacing(6),
    [breakpoints.down('desktopS')]: {
      top: 'calc(50% - 32px)',
    },
  },
  // Exception: the theme has no typography variant for the step number (Noto Sans Light 32px/60px in the design).
  // The closest ones are off-size or switch to a much smaller mobile token, so it is styled here by hand.
  stepNumber: {
    fontFamily: typography.h5Landing?.fontFamily,
    fontSize: '32px',
    lineHeight: '60px',
    textAlign: 'center',
    background: colors.gradients.borderAccent,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
});

export default styles;
