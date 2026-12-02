import { createStyles, Theme } from '@material-ui/core';
import { aiChatFullScreenMedia, aiChatLauncherBottom } from 'styles/shared';

const GRADIENT_FRAME_WIDTH = 2;

const styles = ({
  breakpoints, colors, borders, shadow, spacing, transitions, zIndex,
}: Theme) => createStyles({
  // Positions the chat and draws its gradient frame. Its height follows `inner`
  panel: {
    position: 'fixed',
    zIndex: zIndex.speedDial,
    right: `calc(${spacing(4)}px + env(safe-area-inset-right, 0px))`,
    // Opens above the launcher
    bottom: `calc(${aiChatLauncherBottom({ spacing })} + ${spacing(12)}px)`,
    width: spacing(64),
    maxWidth: `calc(100vw - ${spacing(8)}px)`,
    padding: GRADIENT_FRAME_WIDTH,
    borderRadius: borders.radius3,
    background: colors.gradients.borderAccent,
    // The strongest theme shadow, the one dropdowns and pickers float on
    boxShadow: shadow.dropShadow200,
    [aiChatFullScreenMedia({ breakpoints })]: {
      inset: 0,
      width: '100%',
      maxWidth: 'none',
      height: '100%',
      padding: 0,
      borderRadius: borders.radiusZero,
    },
  },
  // Sets the chat height (the frame adds GRADIENT_FRAME_WIDTH on each side) and animates expanding
  inner: {
    height: `calc(min(${spacing(94)}px, calc(100dvh - ${spacing(24)}px)) - ${2 * GRADIENT_FRAME_WIDTH}px)`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    borderRadius: borders.radius3 - GRADIENT_FRAME_WIDTH,
    background: colors.base.white,
    transition: transitions.create('height', {
      duration: transitions.duration.standard,
      easing: transitions.easing.easeInOut,
    }),
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
    [aiChatFullScreenMedia({ breakpoints })]: {
      height: '100%',
      transition: 'none',
      borderRadius: borders.radiusZero,
      paddingTop: 'env(safe-area-inset-top, 0px)',
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    },
  },
  // Grows upwards to the top of the viewport, keeping the same distance from the edge as on the other sides
  innerExpanded: {
    height: `calc(100dvh - ${aiChatLauncherBottom({ spacing })} - ${spacing(16)}px - ${2 * GRADIENT_FRAME_WIDTH}px)`,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(2),
    // The right side is 1 step less: the icon buttons bring 6px of padding of their own
    padding: spacing(2, 1.5, 2, 2.5),
    background: colors.layout.backgroundTertiary,
    borderBottom: `1px solid ${colors.base.jetGrey150}`,
  },
  avatar: {
    flex: 'none',
    display: 'grid',
    placeItems: 'center',
    width: spacing(7),
    height: spacing(7),
    borderRadius: borders.radius2,
    background: colors.gradients.borderAccent,
    color: colors.icon.reversedPrimary,
  },
  who: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(1),
    color: colors.additional.green600,
    '&::before': {
      content: '""',
      width: spacing(4 / 3),
      height: spacing(4 / 3),
      borderRadius: borders.radius1,
      background: 'currentColor',
    },
  },
  statusMuted: {
    color: colors.text.subtle,
  },
  // Figma icon buttons: 24px icons 16px apart. A 36px IconButton (medium) adds 6px around the icon,
  // so the buttons themselves sit 4px apart, as in the portal header
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(2 / 3),
  },
  // Shared IconButton paints its icon via `path { fill }`, so colours are overridden the same way.
  // It also always applies MUI's edge="start" negative margin, which would collapse the gap
  headerButton: {
    margin: 0,
    '& path': {
      fill: colors.icon.secondary,
    },
  },
  clearButton: {
    '&:hover path, &:active path': {
      fill: colors.additional.red500,
    },
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    display: 'flex',
    flexDirection: 'column',
    padding: spacing(3, 2.5),
  },
  content: {
    flex: '1 0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2),
    animation: '$fadeIn 250ms ease-out',
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
  '@keyframes fadeIn': {
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
  historySkeleton: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2),
  },
  // Same shape as a message bubble: the corner on the author's side is squared
  skeletonBubble: {
    height: spacing(7),
    borderRadius: borders.radius2,
  },
  skeletonUser: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: borders.radiusHalfBlock,
  },
  skeletonAssistant: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: borders.radiusHalfBlock,
  },
  centered: {
    margin: 'auto 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(1.5),
    paddingBottom: spacing(4),
    textAlign: 'center',
  },
  emptyTitle: {
    background: colors.text.highlight,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  },
  emptyDescription: {
    maxWidth: '30ch',
  },
  typing: {
    alignSelf: 'flex-start',
    display: 'flex',
    gap: spacing(2 / 3),
    padding: spacing(2, 2.5),
    background: colors.layout.backgroundTertiary,
    borderRadius: borders.radius2,
    borderBottomLeftRadius: borders.radiusHalfBlock,
  },
  typingDot: {
    width: spacing(1),
    height: spacing(1),
    borderRadius: borders.radiusHalfBlock,
    background: colors.icon.subtle,
    animation: '$blink 1.2s infinite',
    '&:nth-child(2)': {
      animationDelay: '.2s',
    },
    '&:nth-child(3)': {
      animationDelay: '.4s',
    },
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
      opacity: 0.6,
    },
  },
  '@keyframes blink': {
    '0%, 80%, 100%': { opacity: 0.25 },
    '40%': { opacity: 1 },
  },
});

export default styles;
