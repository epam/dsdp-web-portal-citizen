import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors }: Theme) => createStyles({
  enabled: {
    color: colors.navigation.navLink.enabled.name,
    '&:hover': {
      background: colors.navigation.navLink.hovered.fill,
      '&:before': {
        content: '""',
        position: 'absolute',
        left: 0,
        height: '100%',
        borderLeft: 0,
      },
    },
  },
  selected: {
    background: colors.navigation.navLink.selected.fill,
    color: colors.navigation.navLink.selected.name,
    '& path': {
      fill: colors.navigation.navLink.selected.icon,
    },
    '&:before': {
      content: '""',
      position: 'absolute',
      left: 0,
      height: '100%',
      borderLeft: 0,
    },
  },
});

export default styles;
