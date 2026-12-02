import { createStyles, Theme } from '@material-ui/core';

const BORDER_WIDTH = 2;

const styles = ({
  spacing, breakpoints, colors, typography,
}: Theme) => createStyles({
  '@global': {
    '.MuiDialog-root > .MuiBackdrop-root': {
      backgroundColor: `${colors.base.blueTransparent300}CC`,
    },
  },
  paper: {
    maxWidth: 720,
    padding: spacing(10),
    borderRadius: spacing(3),
    boxShadow: '0px 4px 12px rgba(96, 104, 128, 0.24)',
    '& .MuiDialogContent-root': {
      padding: 0,
    },
    [breakpoints.down('tabletL')]: {
      width: `calc(100% - ${spacing(6)}px)`,
      maxWidth: `calc(100% - ${spacing(6)}px)`,
      padding: spacing(5),
    },
  },
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(8),
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(4),
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  title: {
    '&&': {
      fontSize: 32,
      fontWeight: 500,
      lineHeight: `${spacing(7)}px`,
    },
  },
  body: {
    '&&': {
      lineHeight: `${spacing(4)}px`,
    },
  },
  illustrationWrapper: {
    width: spacing(16),
    height: spacing(16),
  },
  illustration: {
    width: spacing(16),
    height: spacing(16),
  },
  btnGroup: {
    display: 'flex',
    gap: spacing(4),
    justifyContent: 'center',
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      width: '100%',
      '& button': {
        width: '100%',
      },
    },
  },
  primaryButton: {
    '& .MuiButton-root': {
      minWidth: spacing(20),
      borderRadius: spacing(4),
    },
    '& .MuiButton-root .MuiButton-label': {
      ...typography.accentRegular,
      padding: `${spacing(2)}px ${spacing(5)}px`,
    },
  },
  secondaryButton: {
    '& .MuiButton-root': {
      minWidth: spacing(20),
      borderRadius: spacing(4),
    },
    '& .MuiButton-root .MuiButton-label': {
      ...typography.accentRegular,
      padding: `${spacing(2) - BORDER_WIDTH}px ${spacing(5) - BORDER_WIDTH}px`,
      borderRadius: spacing(4),
    },
  },
});

export default styles;
