import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing2, colors, borders, breakpoints,
}: Theme) => createStyles({
  card: {
    boxSizing: 'border-box',
    display: 'flex',
    gap: spacing2(4),
    minWidth: 0,
    alignItems: 'flex-start',
    overflow: 'hidden',
    background: colors.layout.backgroundSecondary,
    border: `2px solid ${colors.layout.divider300}`,
    borderRadius: borders.radiusZero,
    // tablet and mobile frames: the illustration sits on top of the text, centred
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      alignItems: 'center',
    },
  },
  // paddings and widths repeat the real cards so the page does not jump when the data arrives
  cardEvent: {
    padding: spacing2(4),
    [breakpoints.down('tabletL')]: {
      padding: spacing2(4, 3),
    },
  },
  cardCategory: {
    flex: `0 0 calc(50% - ${spacing2(2.5)}px)`,
    padding: spacing2(4, 3),
    [breakpoints.down('tabletL')]: {
      flex: `0 0 calc(50% - ${spacing2(1.5)}px)`,
    },
    [breakpoints.down('tabletS')]: {
      flex: '0 0 100%',
    },
  },
  cardProvider: {
    padding: spacing2(4, 3),
    [breakpoints.down('tabletL')]: {
      flex: `0 0 calc(50% - ${spacing2(1.5)}px)`,
    },
    [breakpoints.down('tabletS')]: {
      flex: '0 0 100%',
    },
  },
  cardService: {
    padding: spacing2(4),
    [breakpoints.down('tabletL')]: {
      padding: spacing2(4, 3),
    },
  },
  image: {
    // the tablet and mobile frames use a 200px illustration for every card
    [breakpoints.down('tabletL')]: {
      '&&': { width: 200, height: 200 },
    },
  },
  imageEvent: { width: 328, height: 328 },
  imageCategory: { width: 160, height: 160 },
  imageProvider: { width: 208, height: 208 },
  imageService: { width: spacing2(28), height: spacing2(28) },
  text: {
    flex: '1 1 0',
    minWidth: 0,
    alignSelf: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing2(2),
  },
  textGroup: {
    alignSelf: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing2(1.5),
  },
  tabs: {
    display: 'flex',
    alignItems: 'center',
    boxSizing: 'border-box',
    height: 56,
    borderBottom: `1px solid ${colors.layout.divider700}`,
    [breakpoints.down('tabletL')]: {
      height: 52,
    },
  },
  tab: {
    padding: spacing2(0, 3),
  },
  // mobile frame: the dropdown stretched over the full width
  tabsMobileHidden: {
    [breakpoints.down('tabletS')]: {
      display: 'none',
    },
  },
  tabFirst: {
    [breakpoints.down('tabletS')]: {
      flex: 1,
    },
  },
});

export default styles;
