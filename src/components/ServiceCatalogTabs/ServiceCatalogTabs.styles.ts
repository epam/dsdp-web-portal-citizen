import { createStyles, Theme } from '@material-ui/core';

// The catalog tab strip is underlined with a thin dark line, the active tab with a thick accent one.
const styles = ({ colors, spacing2, breakpoints }: Theme) => createStyles({
  tabs: {
    borderBottom: `1px solid ${colors.layout.divider700}`,
    '& .Mui-selected': {
      borderBottom: `1px solid ${colors.layout.divider700}`,
      boxShadow: `inset 0 -${spacing2(0.5)}px 0 ${colors.icon.accent}`,
    },
  },
  mediumSize: {
    padding: `${spacing2(2)}px ${spacing2(3)}px`,
    '&&': { lineHeight: '24px' },
    // tablet frame: 52px tabs
    [breakpoints.down('tabletL')]: {
      padding: `${spacing2(1.75)}px ${spacing2(3)}px`,
    },
  },
  // Mobile frame: the selected tab stretched over the full width with a chevron.
  dropdown: {
    all: 'unset',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing2(2),
    width: '100%',
    padding: spacing2(2, 3),
    cursor: 'pointer',
    color: colors.text.accent,
    background: colors.navigation.tab.selected.fill,
    boxShadow: `inset 0 -${spacing2(0.5)}px 0 ${colors.icon.accent}`,
    '&:focus-visible': {
      outline: `2px solid ${colors.layout.divider500}`,
      outlineOffset: -2,
    },
  },
  dropdownOpen: {},
  dropdownIcon: {
    flexShrink: 0,
    transition: 'transform 0.2s',
    '$dropdownOpen &': { transform: 'rotate(180deg)' },
  },
  tabRoot: {
    borderBottomWidth: 1,
    marginBottom: -1,
    // The default hover swaps in a 2px purple border, which makes the content below jump.
    '&&:hover': {
      borderBottom: `1px solid ${colors.layout.divider700}`,
    },
  },
});

export default styles;
