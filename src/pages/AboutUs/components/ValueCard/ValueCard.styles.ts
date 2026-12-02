import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing2, breakpoints, colors, shadow,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(3),
    flex: '1 0 0',
    minWidth: 0,
    width: '100%',
    border: '2px solid',
    borderImageSource: colors.gradients.borderAccent,
    borderImageSlice: 1,
    padding: spacing2(4, 3),
    background: colors.base.white,
    boxSizing: 'border-box',
    transition: 'box-shadow 0.2s ease',
    '&:hover': { boxShadow: shadow.dropShadow400 },
  },
  title: {
    // two lines are reserved so the descriptions line up across the cards
    [breakpoints.up('tabletL')]: {
      minHeight: spacing2(8),
    },
  },
});

export default styles;
