import { createStyles, Theme } from '@material-ui/core';
import { cardLinkHover } from 'styles/shared';

const styles = ({
  spacing2, colors, borders, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    gap: spacing2(4),
    padding: spacing2(4),
    alignItems: 'flex-start',
    background: colors.layout.backgroundSecondary,
    border: `2px solid ${colors.layout.divider300}`,
    borderRadius: borders.radiusZero,
    ...cardLinkHover({ colors }, { title: '$title', link: '$seeMore' }, '&:hover, &:focus-within'),
    // tablet and mobile frames: the illustration sits on top of the text, centred
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: spacing2(4),
      padding: `${spacing2(4)}px ${spacing2(3)}px`,
      boxSizing: 'border-box',
    },
  },
  clickable: {
    cursor: 'pointer',
  },
  rootReversed: {
    flexDirection: 'row-reverse',
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
    },
  },
  image: {
    flex: '0 0 328px',
    width: 328,
    height: 328,
    alignSelf: 'flex-start',
    overflow: 'hidden',
    position: 'relative',
    '& img': {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      display: 'block',
    },
    [breakpoints.down('tabletL')]: {
      flex: 'none',
      width: 200,
      height: 200,
      alignSelf: 'center',
    },
  },
  description: {
    flex: '1 0 0',
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
    [breakpoints.down('tabletL')]: {
      flex: '1 1 auto',
      width: '100%',
    },
  },
  title: {
    color: colors.text.primary,
  },
  textBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
    color: colors.text.primary,
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1.5),
  },
  bulletList: {
    display: 'flex',
    flexDirection: 'column',
  },
  // the link button without its own padding, as in the design
  seeMore: {
    '&&': {
      alignSelf: 'flex-start',
      padding: 0,
      '&:hover, &:active': { background: 'none' },
    },
    '&:focus-visible': {
      outline: `2px solid ${colors.layout.divider500}`,
      outlineOffset: 4,
    },
  },
  seeMoreTitle: {
    '&&': { marginRight: spacing2(1) },
  },
  // the design draws the bullets as "•" characters in the text colour, not as separate dots
  bulletItem: {
    display: 'flex',
    gap: spacing2(0.5),
    color: colors.text.primary,
    '&::before': {
      content: '"•"',
    },
  },
});

export default styles;
