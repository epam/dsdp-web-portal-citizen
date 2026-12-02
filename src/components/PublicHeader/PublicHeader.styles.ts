import { createStyles, Theme } from '@material-ui/core/styles';

export type PublicHeaderStyleProps = {
  dropdownTop: number;
};

const styles = ({
  spacing, spacing2, colors, typography, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: spacing(3),
    gap: spacing2(4),
    position: 'relative',
    [breakpoints.down('desktopS')]: {
      minHeight: spacing2(5),
      gap: spacing2(2),
    },
  },
  logoWrapper: {
    flexShrink: 0,
  },
  logoWrapperHidden: {
    [breakpoints.down('desktopS')]: {
      display: 'none',
    },
  },
  content: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing2(4),
    flex: 1,
    position: 'relative',
    [breakpoints.down('desktopS')]: {
      marginLeft: 0,
      minWidth: 0,
      gap: spacing2(2),
      justifyContent: 'flex-end',
    },
  },
  logo: {
    '& div, & div svg, & img': {
      height: `${spacing(7)}px !important`,
      width: 'auto !important',
    },
    '& img': {
      display: 'block',
    },
    [breakpoints.down('desktopS')]: {
      '& div, & div svg, & img': {
        height: `${spacing2(3.125)}px !important`,
        width: 'auto !important',
      },
    },
  },
  menu: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing2(4),
    margin: '0 auto',
    [breakpoints.down('desktopS')]: {
      display: 'none',
    },
  },
  menuSearchOpen: {
    display: 'none',
  },
  // Drawer rows (nav-item in Figma): 44px high, 12px padding, 8px gap between icon and text
  mobileNavLink: {
    ...typography.accentRegularCompact,
    color: colors.navigation.navLink.enabled.name,
    textDecoration: 'none',
    borderRadius: colors.navigation.navLink.corner,
    padding: spacing(2),
    display: 'flex',
    alignItems: 'center',
    gap: spacing2(1),
    transition: 'background 0.2s ease, color 0.2s ease',
    '&:hover': {
      backgroundColor: colors.layout.backgroundTertiary,
      color: colors.navigation.navLink.hovered.name,
    },
  },
  mobileNavLinkActive: {
    color: colors.navigation.navLink.selected.name,
  },
  drawerUserRow: {
    '&:hover': {
      backgroundColor: 'transparent',
      color: colors.navigation.navLink.enabled.name,
    },
  },
  drawerActionRow: {
    width: '100%',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    textAlign: 'left' as const,
  },
  drawerAccount: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(0.5),
  },

  languageSwitcher: {
    order: 2,
    [breakpoints.down('desktopS')]: {
      '&&': {
        width: 'auto',
        marginRight: 0,
      },
    },
    [breakpoints.down('tabletS')]: {
      order: 0,
    },
  },
  languageSwitcherHidden: {
    [breakpoints.down('desktopS')]: {
      display: 'none',
    },
  },
  headerAuth: {
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  userMenuTriggerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing2(1),
  },
  userDropdownPopper: {
    '& .MuiPaper-root': {
      width: spacing(25),
      boxSizing: 'border-box' as const,
    },
    '& [class*="MenuList-root"]': {
      minWidth: 0,
    },
    '& [class*="MenuItem-value"]': {
      lineHeight: `${spacing(4)}px`,
    },
  },
  searchButton: {
    color: colors.additional.royalBlue700,
    padding: spacing(0.75),
    borderRadius: spacing(0.75),
  },
  searchBackButton: {
    display: 'none',
    color: colors.additional.royalBlue700,
    [breakpoints.down('desktopS')]: {
      display: 'flex',
    },
  },
  searchBarWrapper: {
    order: 1,
    flex: '0 0 auto',
    alignSelf: 'stretch',
    position: 'relative',
    minWidth: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    [breakpoints.down('desktopS')]: {
      flex: 1,
      gap: spacing(2),
    },
    [breakpoints.down('tabletS')]: {
      order: 2,
      flex: '0 0 auto',
    },
  },
  searchBarWrapperOpen: {
    flex: 1,
    gap: spacing(2),
  },
  rightButtons: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing2(4),
    flexShrink: 0,
  },
  rightButtonsHidden: {
    [breakpoints.down('desktopS')]: {
      display: 'none',
    },
  },
  searchBar: {
    display: 'none',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    height: spacing(8),
  },
  searchBarOpen: {
    display: 'flex',
  },
  searchInput: {
    flex: 1,
    width: 'auto !important',
    minWidth: 0,
    maxWidth: 'none',
    [breakpoints.down('tabletS')]: {
      '& [class*="Popper-root"]': {
        position: 'fixed !important',
        left: '0 !important',
        top: ({ dropdownTop }: PublicHeaderStyleProps) => `calc(${dropdownTop}px + ${spacing(1)}px) !important`,
        bottom: '0 !important',
        width: '100vw !important',
        height: 'auto !important',
        transform: 'none !important',
        overflow: 'hidden',
      },
      '& [class*="Popper-root"] .MuiPaper-root': {
        height: '100%',
        overflowY: 'auto',
        borderRadius: 0,
      },
    },
  },
  burgerButton: {
    display: 'none',
    color: colors.additional.royalBlue700,
    padding: spacing(1),
    [breakpoints.down('desktopS')]: {
      display: 'flex',
    },
  },
  drawerPaper: {
    width: spacing2(40),
    backgroundColor: colors.layout.backgroundPrimary,
    [breakpoints.down('tabletS')]: {
      width: spacing2(34),
    },
  },
  drawerContent: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box' as const,
    padding: spacing2(3),
    height: '100%',
    [breakpoints.down('tabletS')]: {
      padding: spacing2(2),
    },
  },
  drawerHeader: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: spacing2(3),
  },
  drawerNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(0.5),
  },
  drawerFooter: {
    marginTop: 'auto',
    padding: spacing2(3, 0),
    borderTop: `1px solid ${colors.layout.divider700}`,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(3),
  },
});

export default styles;
