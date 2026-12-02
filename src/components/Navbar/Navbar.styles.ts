import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  box: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    [breakpoints.down('tabletL')]: {
      width: spacing(15),
      height: spacing(4),
      overflow: 'hidden',
      '& div': {
        transform: 'scale(0.5)',
        transformOrigin: 'left top',
      },
    },
  },
});

export default styles;
