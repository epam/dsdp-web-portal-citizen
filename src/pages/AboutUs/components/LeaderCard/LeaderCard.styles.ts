import { createStyles, Theme } from '@material-ui/core';

const LEADER_CARD_WIDTH = 290;
const LEADER_CARD_TABLET_WIDTH = 258;

const styles = ({
  spacing2, breakpoints, colors, shadow,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    width: LEADER_CARD_WIDTH,
    border: '2px solid',
    borderImageSource: colors.gradients.borderAccent,
    borderImageSlice: 1,
    padding: spacing2(4, 3),
    background: colors.base.white,
    boxSizing: 'border-box',
    transition: 'box-shadow 0.2s ease',
    '&:hover': { boxShadow: shadow.dropShadow400 },
    [breakpoints.down('tabletL')]: {
      width: LEADER_CARD_TABLET_WIDTH,
    },
  },
  photoWrapper: {
    width: '100%',
    aspectRatio: '1',
    overflow: 'hidden',
    flexShrink: 0,
  },
  photo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.additional.royalBlue150,
    color: colors.base.white,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  photoPlaceholderIcon: {
    width: '70%',
    height: '70%',
  },
  content: {
    marginTop: spacing2(4),
    display: 'flex',
    flexDirection: 'column',
  },
  name: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: spacing2(8),
    marginBottom: spacing2(3),
  },
  namePart: {
    display: 'block',
    background: colors.gradients.borderAccent,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
});

export default styles;
