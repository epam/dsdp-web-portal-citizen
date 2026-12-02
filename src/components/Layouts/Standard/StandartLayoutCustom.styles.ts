import { createStyles, Theme } from '@material-ui/core';

const sideBarWidth = 240;
const sideBarLargeWidth = 318;
const styles = ({
  colors, breakpoints,
}: Theme) => createStyles({
  root: {
    maxWidth: 'none',
  },
  main: {
    [breakpoints.up('desktopS')]: {
      background: colors.layout.backgroundSecondary,
      padding: 0,
    },
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    // the footer glow bleeds past the footer; clip keeps it from stretching the page
    overflow: 'clip',
  },
  body: {
    background: colors.gradients.backgroundCabinet,
    boxShadow: 'none',
    flex: 1,
    minHeight: 0,
    [breakpoints.up('desktopS')]: {
      borderRadius: 0,
    },
  },
  sidebar: {
    width: sideBarWidth,
    background: colors.layout.backgroundSecondary,
    height: '100vh',
    position: 'fixed',
    borderRight: `1px solid ${colors.layout.divider300}`,
    [breakpoints.up('desktopL')]: {
      width: sideBarLargeWidth,
    },
  },
  link: {
    marginBottom: 0,
    paddingLeft: 0,
    [breakpoints.up('desktopS')]: {
      marginBottom: 0,
    },
  },
  languageSwitcher: {
    gridColumn: 2,
  },
});
export default styles;
