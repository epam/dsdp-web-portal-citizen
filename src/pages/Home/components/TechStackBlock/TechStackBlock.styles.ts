import { createStyles, Theme } from '@material-ui/core';

const LOGO_SIZE = 30;

const styles = ({
  spacing2, colors, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  title: {
    marginBottom: spacing2(4),
    textAlign: 'left',
  },
  rows: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1.5),
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    gap: spacing2(1.5),
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
    },
  },
  category: {
    boxSizing: 'border-box',
    minWidth: 0,
    border: `1px solid ${colors.additional.royalBlue150}`,
    backgroundColor: colors.additional.royalBlue100,
    padding: spacing2(2),
  },
  categoryTransparent: {
    backgroundColor: 'transparent',
  },
  categoryFull: {
    flex: '1 1 100%',
  },
  categoryHalf: {
    flex: '1 1 0',
  },
  // wide category keeps all icons on one line; its narrow partner takes the remaining space
  categoryWide: {
    flex: '0 1 auto',
    [breakpoints.down('tabletS')]: {
      flex: '1 1 auto',
    },
  },
  categoryNarrow: {
    flex: '1 1 0',
    [breakpoints.down('tabletS')]: {
      flex: '1 1 auto',
    },
  },
  categoryName: {
    display: 'block',
    marginBottom: spacing2(1),
    color: colors.text.secondary,
  },
  logos: {
    display: 'flex',
    flexWrap: 'nowrap',
    alignItems: 'center',
    gap: spacing2(3),
    overflowX: 'auto',
  },
  logo: {
    display: 'block',
    flexShrink: 0,
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    objectFit: 'contain',
  },
});

export default styles;
