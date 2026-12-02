import { createStyles, Theme } from '@material-ui/core';

export default ({ spacing, colors, breakpoints }: Theme) => createStyles({
  desktopButtons: {
    display: 'flex',
    gap: spacing(4),
    alignItems: 'center',
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  mobileButtonWrapper: {
    display: 'none',
    [breakpoints.down('tabletS')]: {
      display: 'block',
    },
  },
  button: {
    '& .Mui-disabled': {
      '& .MuiButton-label': {
        color: colors.controls.button.primary.disabled.name,
      },
      '& path': {
        fill: colors.controls.button.primary.disabled.icon,
      },
    },
  },
  popperContent: {
    padding: spacing(2),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(1),
  },
});
