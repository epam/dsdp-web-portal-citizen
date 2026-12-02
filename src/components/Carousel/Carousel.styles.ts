import { createStyles, Theme } from '@material-ui/core';

// Single source of truth for the carousel item horizontal padding (per side, in theme spacing units).
// Consumers that need the exact pixel value can multiply by 2 sides * theme.spacing(1).
export const CAROUSEL_ITEM_PADDING_FACTOR = 2;

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  root: {
    '& .carousel.carousel-slider': {
      overflowX: 'clip',
      overflowY: 'visible',
    },
    '& .carousel .slider-wrapper': {
      overflowX: 'clip',
      overflowY: 'visible',
    },
    '& .carousel .slide': {
      display: 'flex',
      alignItems: 'stretch',
      background: 'transparent',
      overflow: 'visible',
    },
    '& .carousel .control-dots, & .carousel .control-arrow': {
      display: 'none',
    },
  },
  item: {
    padding: spacing(0, CAROUSEL_ITEM_PADDING_FACTOR),
    width: '100%',
    height: '100%',
    [breakpoints.down('tabletL')]: {
      minWidth: spacing(33), // 264px — Figma mobile card width
    },
    display: 'flex',
    '& > *': {
      flex: 1,
    },
  },
});

export default styles;
