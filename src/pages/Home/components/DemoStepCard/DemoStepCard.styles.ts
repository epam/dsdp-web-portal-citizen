import { createStyles, Theme } from '@material-ui/core';
import cardSharedStyles from 'components/cardSharedStyles';

export const DEMO_STEP_CARD_WIDTH = 290;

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
      flex: '0 0 auto',
      width: DEMO_STEP_CARD_WIDTH,
      height: 472,
      overflow: 'hidden',
      border: '2px solid',
      borderImageSource: colors.gradients.borderAccent,
      borderImageSlice: 1,
    },
    clickable: {
      cursor: 'pointer',
      '&:hover': {
        borderImageSource: 'none',
        borderColor: colors.layout.divider700,
      },
    },
    rootFeatured: {
      height: 504,
    },
    content: {
      flex: '1 1 auto',
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: spacing(2.25),
      padding: spacing2(4, 3),
    },
    header: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
    order: {
      display: 'inline-block',
      marginBottom: spacing2(3),
      background: colors.gradients.borderAccent,
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    // title group (title + subtitle) 4px apart; the body is 24px below it
    textBlock: {
      ...textBlock,
      gap: 0,
    },
    title: {
      color: colors.text.primary,
      transition: 'color 0.2s ease',
      '$clickable:hover &': {
        color: colors.text.accent,
        textDecoration: 'underline',
      },
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
    },
    subtitle: {
      marginTop: spacing2(0.5),
      color: colors.text.secondary,
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
    },
    descriptionText: {
      marginTop: spacing2(3),
      color: colors.text.primary,
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 7,
      WebkitBoxOrient: 'vertical',
    },
    button: {
      marginTop: 'auto',
    },
    iconButton: {
      alignSelf: 'flex-start',
      '&& path': {
        fill: colors.icon.primary,
      },
      '$clickable:hover && path': {
        fill: colors.icon.accent,
      },
    },
    labelButton: {
      '& .MuiButton-root': {
        textTransform: 'uppercase',
      },
    },
  });
};

export default styles;
