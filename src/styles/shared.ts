import { Theme } from '@material-ui/core';
import glow from 'assets/bg-glow-service-catalog.svg';

interface CardLinkTargets {
  // JSS references (`$title`) of the heading and of the "See more" link inside the card
  title: string;
  link: string;
}

// Hover and keyboard focus of a card that leads somewhere: blue border, blue underlined title and blue link.
export const cardLinkHover = (
  { colors }: Pick<Theme, 'colors'>,
  { title, link }: CardLinkTargets,
  trigger = '&:hover, &:focus-visible',
) => ({
  [trigger]: {
    borderColor: colors.layout.divider500,
    [`& ${title}`]: { color: colors.text.accent, textDecoration: 'underline' },
    [`& ${link}`]: { color: colors.text.accent },
    // the arrow of a link button is filled with its own colour
    [`& ${link} svg`]: { fill: colors.text.accent },
  },
});

export const cardFocusRing = ({ colors }: Pick<Theme, 'colors'>) => ({
  '&:focus-visible': {
    outline: `2px solid ${colors.layout.divider500}`,
    outlineOffset: 2,
  },
});

// Size of the blurred shape in the design (the exported image adds the blur margin around it).
const GLOW_SHAPE_WIDTH = 1025;
const GLOW_SMALL_SHAPE_WIDTH = 362;
const GLOW_IMAGE_RATIO = 1722 / 1559;
const GLOW_IMAGE_WIDTH = 1559;
const GLOW_SMALL_SCALE = GLOW_SMALL_SHAPE_WIDTH / GLOW_SHAPE_WIDTH;

// Decorative glow behind the content of the service pages, placed like in the design.
// Apply it to the layout root: `classes={{ root: classes.publicLayoutRoot }}`.
export const pageGlowStyles = ({ breakpoints }: Pick<Theme, 'breakpoints'>) => ({
  position: 'relative' as const,
  '&::before': {
    content: '""',
    position: 'absolute' as const,
    zIndex: -1,
    pointerEvents: 'none' as const,
    backgroundImage: `url("${glow}")`,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
    width: GLOW_IMAGE_WIDTH,
    height: GLOW_IMAGE_WIDTH * GLOW_IMAGE_RATIO,
    left: 'calc(50% - 93px)',
    top: -92,
    opacity: 0.1,
    // tablet and mobile frames use a smaller shape that hangs over the right edge
    [breakpoints.down('tabletL')]: {
      width: GLOW_IMAGE_WIDTH * GLOW_SMALL_SCALE,
      height: GLOW_IMAGE_WIDTH * GLOW_IMAGE_RATIO * GLOW_SMALL_SCALE,
      left: 'calc(100% - 287px)',
      top: 195,
      opacity: 0.3,
    },
  },
});

// AI Assistant chat: pages with their own fixed elements (cookie banner, "back to top") can lift the
// launcher by setting --ai-launcher-offset on an ancestor
export const aiChatLauncherBottom = ({ spacing }: Pick<Theme, 'spacing'>) => (
  `calc(var(--ai-launcher-offset, ${spacing(4)}px) + env(safe-area-inset-bottom, 0px))`
);

// Below this viewport height a floating chat panel leaves almost no room for messages (landscape phones)
const AI_CHAT_FULL_SCREEN_MAX_HEIGHT = 600;

// Media query under which the AI Assistant chat takes the whole screen: narrow or short viewports
export const aiChatFullScreenMedia = ({ breakpoints }: Pick<Theme, 'breakpoints'>) => (
  `${breakpoints.down('tabletS')}, (max-height: ${AI_CHAT_FULL_SCREEN_MAX_HEIGHT - 0.05}px)`
);
