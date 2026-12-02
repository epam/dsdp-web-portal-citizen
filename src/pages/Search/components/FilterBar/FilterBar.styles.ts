import { createStyles, Theme } from '@material-ui/core';

const activeTrigger = (colors: Theme['colors']) => ({
  color: colors.additional.royalBlue700,
  '& $triggerLabel': {
    color: colors.additional.royalBlue700,
  },
  '& $triggerIcon': {
    transform: 'rotate(180deg)',
  },
  '&::before': {
    background: colors.base.blueTransparent400,
  },
});

const styles = ({
  spacing, colors, borders, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(4),
    [breakpoints.down('tabletS')]: {
      gap: spacing(4),
      overflowX: 'auto',
      scrollbarWidth: 'none',
      '-ms-overflow-style': 'none',
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      padding: `${spacing(1)}px ${spacing(2)}px`,
      margin: `0 -${spacing(2)}px`,
      '& > *': {
        flexShrink: 0,
      },
    },
  },
  sheetMenu: {
    '&.MuiList-root': {
      width: '100%',
      maxWidth: '100%',
    },
  },
  triggerWrapper: {
    textTransform: 'none !important' as 'none',
    '&:focus $triggerButton, &:focus-within $triggerButton': activeTrigger(colors),
  },
  mobileTriggerWrapper: {
    display: 'inline-flex',
    cursor: 'pointer',
    outline: 'none',
  },
  triggerButton: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: spacing(1.5),
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    color: colors.additional.royalBlue500,
    '& $triggerLabel': {
      color: colors.additional.royalBlue500,
    },
    '&::before': {
      content: '""',
      position: 'absolute',
      top: -6,
      right: -11,
      bottom: -6,
      left: -12,
      background: 'transparent',
      borderRadius: borders.radius3,
      transition: 'background-color 0.15s ease-in-out',
    },
    '&:hover::before': {
      background: colors.base.blueTransparent200,
    },
  },
  triggerLabel: {
    position: 'relative',
    display: 'inline-block',
    maxWidth: spacing(40),
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    verticalAlign: 'middle',
    [breakpoints.down('tabletS')]: {
      maxWidth: spacing(30),
    },
  },
  triggerIcon: {
    position: 'relative',
    transition: 'transform 0.15s ease-in-out',
  },
  categoriesMenu: {
    width: spacing(44),
    maxHeight: spacing(50),
    overflowY: 'auto' as const,
    '& .MuiMenuItem-root': {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      display: 'block',
    },
  },
  menuItem: {
    minWidth: spacing(24),
    '& .MuiMenuItem-root': {
      minHeight: spacing(6),
      paddingRight: spacing(6),
    },
    '& .MuiMenuItem-root:hover': {
      backgroundColor: colors.base.blueTransparent200,
    },
    '& .MuiSvgIcon-root': {
      width: spacing(3),
      height: spacing(3),
    },
  },
});

export default styles;
