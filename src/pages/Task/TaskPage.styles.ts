import { Theme, createStyles } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  timerAnchor: {
    marginBottom: spacing(4),
    [breakpoints.up('tabletL')]: {
      position: 'relative',
      height: 0,
      marginBottom: 0,
    },
  },
  timer: {
    [breakpoints.up('tabletL')]: {
      position: 'absolute',
      right: 0,
      // lifts the timer past the layout title block's marginBottom so it sits beside the title
      bottom: spacing(6),
    },
  },
});

export default styles;
