import { createStyles, Theme } from '@material-ui/core';
import footerDecor from 'assets/footer-decor.svg';

const COLUMN_WIDTH = 34.75;
const DECOR_SIZE = { width: 1191, height: 1108 };

export default ({
  spacing, spacing2, colors, breakpoints, typography,
}: Theme) => createStyles({
  footer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing2(4),
    width: '100%',
    boxSizing: 'border-box',
    padding: spacing(0, 6),
    // below desktopS the columns bring their own 24px: 12 + 24 lines the text up with the 36px page margin
    [breakpoints.down('desktopS')]: {
      padding: spacing2(0, 1.5),
    },
    [breakpoints.down('tabletL')]: {
      padding: 0,
    },
  },
  decor: {
    position: 'absolute',
    left: -592,
    top: -250,
    width: DECOR_SIZE.width,
    height: DECOR_SIZE.height,
    backgroundImage: `url("${footerDecor}")`,
    backgroundSize: '100% 100%',
    transform: 'rotate(180deg)',
    pointerEvents: 'none',
    zIndex: -1,
    [breakpoints.down('desktopS')]: {
      top: -21,
    },
    [breakpoints.down('tabletS')]: {
      top: 211,
    },
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: colors.layout.divider700,
    flexShrink: 0,
  },
  inner: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
    width: '100%',
    maxWidth: spacing(205.5), // 1233px, the 1232px design content width
    boxSizing: 'border-box',
  },
  innerFullWidth: {
    maxWidth: 'none',
  },
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing2(5),
    [breakpoints.down('desktopS')]: {
      gap: 0,
    },
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1.5),
    flex: '1 1 0',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: spacing2(3, 2),
    [breakpoints.down('desktopS')]: {
      flex: 'none',
      width: spacing2(COLUMN_WIDTH),
      padding: spacing2(2, 3),
    },
    [breakpoints.down('tabletS')]: {
      padding: spacing2(2),
    },
  },
  columnTitle: {
    '&&': {
      ...typography.h4,
      margin: 0,
    },
  },
  link: {
    ...typography.linkMedium,
    color: colors.navigation.textLink.enabled.text,
    '&:hover': {
      color: colors.navigation.textLink.hovered.text,
    },
  },
  bottomRow: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing2(3),
    boxSizing: 'border-box',
    padding: spacing2(0, 2, 3),
    [breakpoints.down('desktopS')]: {
      padding: spacing2(0, 3, 3),
    },
    [breakpoints.down('tabletS')]: {
      padding: spacing2(0, 2, 3),
    },
  },
  info: {
    display: 'flex',
    flex: 1,
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing2(1.5),
    minWidth: 0,
  },
});
