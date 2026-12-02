import { createStyles, Theme } from '@material-ui/core';
import { cardFocusRing, cardLinkHover } from 'styles/shared';

const styles = ({
  spacing2, colors, borders, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    gap: spacing2(4),
    padding: `${spacing2(4)}px ${spacing2(3)}px`,
    alignItems: 'flex-start',
    background: colors.layout.backgroundSecondary,
    border: `2px solid ${colors.layout.divider300}`,
    borderRadius: borders.radiusZero,
    overflow: 'hidden',
    // tablet and mobile frames: the logo sits on top of the text, centred
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      alignItems: 'center',
      flex: `0 0 calc(50% - ${spacing2(1.5)}px)`,
      boxSizing: 'border-box',
    },
    [breakpoints.down('tabletS')]: {
      flex: '0 0 100%',
    },
  },
  logo: {
    width: 208,
    height: 208,
    flexShrink: 0,
    overflow: 'hidden',
    '& img': {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      display: 'block',
    },
    [breakpoints.down('tabletL')]: {
      width: 200,
      height: 200,
    },
  },
  description: {
    flex: '1 0 0',
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(3),
    [breakpoints.down('tabletL')]: {
      flex: '1 1 auto',
      width: '100%',
    },
  },
  text: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
  },
  title: {
    color: colors.text.primary,
  },
  descriptionText: {
    color: colors.text.primary,
  },
  counter: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing2(1),
    color: colors.text.secondary,
  },
  counterIcon: {
    flexShrink: 0,
  },
  // only the hook for the link colour on hover, the look comes from CardSeeMore
  seeMore: {},
  clickable: {
    cursor: 'pointer',
    ...cardLinkHover({ colors }, { title: '$title', link: '$seeMore' }),
    ...cardFocusRing({ colors }),
  },
});

export default styles;
