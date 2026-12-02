import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors, breakpoints,
}: Theme) => ({
  destructiveMenuItem: {
    color: colors.text.error,
    '&:hover': {
      color: colors.text.error,
      backgroundColor: colors.additional.red100,
    },
  },
  'button-header': {
    display: 'block',
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  'button-footer': {
    display: 'none',
    [breakpoints.down('tabletS')]: {
      display: 'block',
      marginTop: spacing(4),
    },
  },
  iconButton: {
    gap: spacing(1),
  },
  'buttons-footer': {
    display: 'none',
    [breakpoints.down('tabletS')]: {
      display: 'flex',
      paddingTop: spacing(2),
      marginTop: spacing(2),
      borderTop: `1px solid ${colors.layout.divider300}`,
      '& button': { marginLeft: 'auto' },
    },
  },
  'buttons-header': {
    display: 'flex',
    gap: spacing(3),
    alignItems: 'center',
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  menu: {
    '& .MuiMenu-paper': {
      minWidth: spacing(40),
    },
  },
}));
