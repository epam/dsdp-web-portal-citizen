import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors, breakpoints }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(4.5),
    paddingTop: spacing(4.5),
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    [breakpoints.down('tabletL')]: {
      paddingLeft: spacing(2),
      paddingRight: spacing(2),
    },
  },
  navButtons: {
    display: 'flex',
    gap: spacing(3),
    alignItems: 'center',
    flexShrink: 0,
  },
  navButtonsAbove: {
    [breakpoints.down('tabletL')]: {
      display: 'none',
    },
  },
  navButtonsBelow: {
    display: 'none',
    [breakpoints.down('tabletL')]: {
      display: 'flex',
      justifyContent: 'center',
      paddingLeft: spacing(2),
      paddingRight: spacing(2),
    },
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    position: 'relative',
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
    flexShrink: 0,
    '&:disabled': {
      '&::before': { background: colors.controls.button.secondary.disabled.stroke },
      cursor: 'default',
    },
  },
  navIcon: {
    width: 24,
    height: 24,
    display: 'block',
    color: colors.controls.button.secondary.enabled.icon,
    '$navButton:disabled &': {
      color: colors.controls.button.secondary.disabled.icon,
    },
  },
});

export default styles;
