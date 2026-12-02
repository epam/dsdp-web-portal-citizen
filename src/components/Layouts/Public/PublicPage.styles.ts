import { createStyles, Theme } from '@material-ui/core/styles';

const styles = ({ spacing, transitions }: Theme) => createStyles({
  '@keyframes pageEnter': {
    from: {
      opacity: 0,
      transform: `translateY(${spacing(1)}px)`,
    },
    to: {
      opacity: 1,
      transform: 'none',
    },
  },
  // no fill-mode: once finished the page has no transform, so fixed/sticky children behave as usual
  root: {
    animation: `$pageEnter ${transitions.duration.short}ms ${transitions.easing.easeOut}`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
});

export default styles;
