import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors, typography }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(4),
  },
  initialRoot: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(6),
    width: '100%',
  },
  initialIconWrap: {
    position: 'relative',
    width: 156,
    height: 156,
    flex: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialIconBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 156,
    height: 156,
  },
  initialIcon: {
    position: 'relative',
    color: colors.additional.purplyBlue500,
  },
  textBlock: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing(4),
    maxWidth: 384,
  },
  title: {
    textAlign: 'center',
    color: colors.text.primary,
    fontWeight: 600,
  },
  description: {
    textAlign: 'center',
    color: colors.text.secondary,
  },
  resetButton: {
    '& .MuiButton-root': {
      minWidth: 120,
      borderRadius: spacing(4),
    },
    '& .MuiButton-root .MuiButton-label': {
      ...typography.accentRegular,
      padding: `${spacing(2) - 2}px ${spacing(5) - 2}px`,
      borderRadius: spacing(4),
    },
    '&:hover .MuiButton-label': {
      color: colors.base.white,
      backgroundColor: colors.additional.royalBlue500,
    },
  },
});

export default styles;
