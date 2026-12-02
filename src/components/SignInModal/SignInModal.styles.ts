import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, breakpoints, colors, borders,
}: Theme) => createStyles({
  paper: {
    maxWidth: spacing(121),
    width: spacing(121),
    padding: spacing(7, 8),
    borderRadius: borders.radiusZero,
    '& .MuiDialogContent-root': {
      padding: 0,
    },
    [breakpoints.down('tabletL')]: {
      width: spacing(113),
      maxWidth: `calc(100% - ${spacing(6)}px)`,
      margin: spacing(3),
      padding: spacing(7, 5),
    },
    [breakpoints.down('tabletS')]: {
      width: `calc(100% - ${spacing(6)}px)`,
      padding: spacing(4, 3),
    },
  },
  closeButton: {
    '&&': {
      top: spacing(6),
      right: spacing(8),
      [breakpoints.down('tabletL')]: {
        top: spacing(6),
        right: spacing(5),
      },
      [breakpoints.down('tabletS')]: {
        top: spacing(4),
        right: spacing(3),
      },
    },
  },
  dialogTitle: {
    '&&': {
      paddingRight: 0,
    },
  },
  titleWrapper: {
    paddingBottom: spacing(3),
    marginBottom: spacing(5),
    borderBottom: `1px solid ${colors.layout.divider700}`,
  },
  title: {
    margin: 0,
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(5),
  },
  blocks: {
    display: 'flex',
    gap: spacing(9),
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
      gap: spacing(4),
    },
  },
  block: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing(4),
    flex: 1,
    minWidth: 0,
    [breakpoints.down('tabletS')]: {
      flex: 'none',
    },
  },
  blockText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(1),
  },
});

export default styles;
