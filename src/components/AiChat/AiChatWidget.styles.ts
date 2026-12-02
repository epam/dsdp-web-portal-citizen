import { createStyles, Theme } from '@material-ui/core';
import { aiChatFullScreenMedia, aiChatLauncherBottom } from 'styles/shared';

const styles = ({
  breakpoints, colors, borders, shadow, spacing, zIndex,
}: Theme) => createStyles({
  launcher: {
    position: 'fixed',
    zIndex: zIndex.speedDial + 1,
    right: `calc(${spacing(4)}px + env(safe-area-inset-right, 0px))`,
    bottom: aiChatLauncherBottom({ spacing }),
    display: 'flex',
    alignItems: 'center',
    gap: spacing(1.5),
    height: spacing(10),
    // Equal visual gaps: the bot glyph has a 3px inset inside its 36px SVG box
    padding: spacing(0, 3.5, 0, 3),
    borderRadius: borders.radius5,
    border: `1px solid ${colors.additional.royalBlue200}`,
    // Soft pastel take on the brand gradient; dark accent text keeps the label readable on it
    background: `linear-gradient(135deg, ${colors.additional.royalBlue150} 0%, `
      + `${colors.additional.blue150} 55%, ${colors.additional.purple100} 100%)`,
    color: colors.text.accent,
    // Same shadow as the panel, so the launcher and the chat read as one floating layer
    boxShadow: shadow.dropShadow200,
    transition: 'transform .15s',
    // Appears once its CMS texts are loaded, a moment after the page
    animation: '$appear 200ms ease-out',
    '&:hover': {
      transform: `translateY(-${spacing(1 / 3)}px)`,
    },
    '&:focus-visible': {
      outline: `3px solid ${colors.text.primary}`,
      outlineOffset: 3,
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      animation: 'none',
      '&:hover': {
        transform: 'none',
      },
    },
  },
  launcherOpen: {
    width: spacing(10),
    padding: 0,
    justifyContent: 'center',
    // Full-screen chat is closed with "Minimize" in its header
    [aiChatFullScreenMedia({ breakpoints })]: {
      display: 'none',
    },
  },
  launcherIcon: {
    display: 'flex',
    color: colors.icon.accent,
  },
  '@keyframes appear': {
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
});

export default styles;
