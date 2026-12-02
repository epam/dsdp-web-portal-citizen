import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, colors,
}: Theme) => createStyles({
  tab: {
    padding: `${spacing(2)}px ${spacing(5)}px`,
    borderRadius: spacing(6),
    cursor: 'pointer',
    color: colors.navigation.publicHeaderLink.enabled.name,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    transition: 'background 0.2s ease, color 0.2s ease',
    whiteSpace: 'nowrap',
    '&:hover': {
      background: colors.navigation.publicHeaderLink.selected.fill,
      color: colors.navigation.publicHeaderLink.selected.name,
    },
  },
  tabSelected: {
    background: colors.navigation.publicHeaderLink.selected.fill,
    color: colors.navigation.publicHeaderLink.selected.name,
  },
});

export default styles;
