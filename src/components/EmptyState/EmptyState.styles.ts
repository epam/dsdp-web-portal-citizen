import { createStyles, Theme } from '@material-ui/core';

const ILLUSTRATION_SIZE = 128;
const TEXT_MAX_WIDTH = 472;

const styles = ({
  spacing2, colors, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: spacing2(3),
    padding: spacing2(7, 0),
    width: '100%',
    [breakpoints.down('tabletS')]: {
      padding: 0,
    },
  },
  illustration: {
    width: ILLUSTRATION_SIZE,
    height: ILLUSTRATION_SIZE,
  },
  textContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1),
    width: '100%',
    maxWidth: TEXT_MAX_WIDTH,
  },
  title: {
    color: colors.text.primary,
  },
  message: {
    color: colors.text.secondary,
  },
});

export default styles;
