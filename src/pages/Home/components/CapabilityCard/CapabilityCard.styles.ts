import { createStyles, Theme } from '@material-ui/core';
import cardSharedStyles from 'components/cardSharedStyles';

export const CAPABILITY_CARD_WIDTH = 290;

const styles = ({
  spacing, spacing2, colors, borders, breakpoints,
}: Theme) => {
  const { textBlock } = cardSharedStyles({
    spacing, colors, borders, breakpoints,
  });

  return createStyles({
    root: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      flex: '0 0 auto',
      width: CAPABILITY_CARD_WIDTH,
      height: 590,
      overflow: 'hidden',
      padding: spacing2(4, 3),
      border: '2px solid',
      borderImageSource: colors.gradients.borderAccent,
      borderImageSlice: 1,
    },
    icon: {
      display: 'block',
      flexShrink: 0,
      width: 130,
      height: 130,
      objectFit: 'contain',
      marginBottom: spacing2(3),
    },
    textBlock: {
      ...textBlock,
      gap: spacing2(3),
    },
    title: {
      color: colors.text.primary,
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical',
    },
    descriptionText: {
      color: colors.text.primary,
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 11,
      WebkitBoxOrient: 'vertical',
    },
  });
};

export default styles;
