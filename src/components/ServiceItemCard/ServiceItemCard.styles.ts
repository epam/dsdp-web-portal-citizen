import { createStyles, Theme } from '@material-ui/core';
import { cardFocusRing, cardLinkHover } from 'styles/shared';

const styles = ({
  colors, borders, breakpoints, spacing2,
}: Theme) => createStyles({
  root: {
    boxSizing: 'border-box',
    display: 'flex',
    gap: spacing2(4),
    minWidth: 0,
    padding: spacing2(4),
    border: `2px solid ${colors.layout.divider300}`,
    borderRadius: borders.radiusZero,
    backgroundColor: colors.layout.backgroundSecondary,
    // tablet and mobile frames: illustration on top of the text
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: spacing2(4),
      padding: spacing2(4, 3),
    },
  },
  clickable: {
    cursor: 'pointer',
    ...cardLinkHover({ colors }, { title: '$title', link: '$arrow' }),
    ...cardFocusRing({ colors }),
  },
  image: {
    flexShrink: 0,
    width: spacing2(28),
    height: spacing2(28),
    '& img': {
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'contain',
    },
    [breakpoints.down('tabletL')]: {
      width: spacing2(25),
      height: spacing2(25),
    },
  },
  content: {
    flex: '1 1 0',
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing2(3),
    [breakpoints.down('tabletL')]: {
      alignSelf: 'stretch',
      gap: spacing2(4),
    },
  },
  textBlock: {
    alignSelf: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1),
    [breakpoints.down('tabletL')]: {
      gap: spacing2(2),
    },
  },
  title: {
    color: colors.text.primary,
  },
  descriptionText: {
    color: colors.text.primary,
  },
  attributes: {
    display: 'flex',
    gap: spacing2(2),
    marginTop: spacing2(1.5),
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      marginTop: 0,
    },
  },
  attribute: {
    flex: '1 1 0',
    minWidth: 0,
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing2(2),
  },
  attributeIcon: {
    flexShrink: 0,
    color: colors.text.secondary,
  },
  attributeText: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(0.25),
  },
  attributeLabel: {
    color: colors.text.secondary,
  },
  arrow: {
    color: colors.text.primary,
  },
});

export default styles;
