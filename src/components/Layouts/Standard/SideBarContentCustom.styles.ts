import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  logo: {
    marginBottom: spacing(4),
    paddingTop: spacing(4),
    paddingBottom: spacing(4),
    position: 'relative',
    [breakpoints.up('desktopS')]: {
      paddingTop: spacing(4),
      paddingBottom: spacing(4),
    },
    '&:after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      width: '100%',
      borderBottom: 'none',
    },
    '& a, & a div, & a svg': {
      height: `${spacing(6)}px !important`,
      width: 'auto !important',
    },
    '& img': {
      display: 'block',
      height: `${spacing(6)}px`,
      width: 'auto',
      maxWidth: '100%',
    },
  },
});

export default styles;
