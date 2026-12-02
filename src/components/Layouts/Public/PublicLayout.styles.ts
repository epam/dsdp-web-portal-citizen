import { createStyles, Theme } from '@material-ui/core/styles';

const styles = ({
  spacing, spacing2, breakpoints, colors,
}: Theme) => createStyles({
  header: {
    width: '100%',
    padding: spacing(0, 6),
    position: 'relative',
    zIndex: 1,
    // tablet and mobile frames: the divider spans the whole width and the content has 16px sides
    [breakpoints.down('tabletL')]: {
      padding: 0,
      borderBottom: `1px solid ${colors.layout.divider700}`,
    },
  },
  headerInner: {
    maxWidth: spacing(205.5), // 1233px, the 1232px design content width
    margin: '0 auto',
    padding: spacing(3, 0),
    boxSizing: 'border-box',
    borderBottom: `1px solid ${colors.layout.divider700}`,
    [breakpoints.down('tabletL')]: {
      padding: spacing2(1.5, 2),
      borderBottom: 'none',
    },
  },
  root: {
    isolation: 'isolate',
    // decorative glows (footer) bleed past the page; clip avoids a scroll container
    overflow: 'clip',
    padding: 0,
    background: colors.gradients.backgroundCabinet,
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    flexGrow: 1,
    // 1230px of content plus the same 36px side gutters as the header, so the page never touches the edges
    maxWidth: spacing(205) + spacing(12),
    width: '100%',
    boxSizing: 'border-box',
    margin: '0 auto',
    padding: spacing(0, 6, 6),
    // tablet frame: 24px page gutters, mobile frame: 16px
    [breakpoints.down('tabletL')]: {
      paddingLeft: spacing2(3),
      paddingRight: spacing2(3),
    },
    [breakpoints.down('tabletS')]: {
      paddingLeft: spacing2(2),
      paddingRight: spacing2(2),
    },
  },
  contentFullWidth: {
    maxWidth: '100%',
    margin: 0,
    padding: 0,
    paddingBottom: 0,
    [breakpoints.down('tabletL')]: {
      paddingLeft: 0,
      paddingRight: 0,
    },
  },
  // keeps the page mounted while its error is shown full screen
  hidden: {
    display: 'none',
  },
  gradientBackground: {
    background: `linear-gradient(to bottom, ${
      colors.additional.royalBlue100
    } 0px, ${colors.additional.royalBlue50} 427px, ${colors.base.white} 834px)`,
  },
});
export default styles;
