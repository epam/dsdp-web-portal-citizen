import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors }: Theme) => createStyles({
  wrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: `calc(100vh - ${spacing(22)}px)`,
    paddingBottom: spacing(7.5),
  },
  inner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(4),
  },
  titleSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(3),
    '& h1': {
      fontWeight: 500,
    },
  },
  contentSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(6),
  },
  textGroup: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(1),
  },
  subtitle: {
    '&&': {
      lineHeight: `${spacing(4)}px`,
      fontWeight: 500,
    },
  },
  button: {
    '&& .MuiButton-label': {
      padding: `${spacing(2)}px ${spacing(5)}px`,
      fontWeight: 500,
      fontSize: 16,
      lineHeight: `${spacing(4)}px`,
      borderRadius: spacing(4),
    },
  },
  errorTag: {
    backgroundColor: `${colors.additional.red100} !important`,
    '& *': {
      color: `${colors.text.error} !important`,
    },
  },
});

export default styles;
