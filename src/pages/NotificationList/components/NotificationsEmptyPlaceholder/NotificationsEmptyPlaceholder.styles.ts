import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints, colors }: Theme) => createStyles({
  root: {
    marginTop: spacing(8),
    maxWidth: spacing(100),
    [breakpoints.down('tabletL')]: {
      marginTop: spacing(5),
    },
  },
  title: {
    marginTop: spacing(2),
  },
  message: {
    marginTop: spacing(2),
  },
  link: {
    '&&': {
      paddingLeft: '0',
      display: 'flex',
      width: 'fit-content',
      '& svg': {
        fill: 'none',
      },
      '& path': {
        stroke: colors.controls.buttonText.enabled.icon,
      },
      '&:hover path': {
        stroke: colors.controls.buttonText.hovered.icon,
      },
    },
  },
});

export default styles;
