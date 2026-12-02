import { createStyles, Theme } from '@material-ui/core/styles';

const styles = ({
  spacing, colors, typography, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    padding: `${spacing(1)}px ${spacing(6)}px`,
    background: colors.base.white,
    width: '100%',
    boxSizing: 'border-box',
  },
  logoAndText: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
  },
  coatOfArms: {
    width: 18,
    height: 18,
    flexShrink: 0,
  },
  officialText: {
    ...typography.textSmallCompact,
    color: colors.text.secondary,
  },
  link: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 0,
  },
  linkText: {
    ...typography.textSmallCompact,
    color: colors.additional.royalBlue500,
  },
  caretIcon: {
    width: 12,
    height: 12,
    color: colors.additional.royalBlue500,
    transition: 'transform 0.2s ease',
  },
  caretIconOpen: {
    transform: 'rotate(180deg)',
  },
  expandedContent: {
    padding: spacing(3, 6, 0, 6),
    background: colors.base.white,
    width: '100%',
    borderTop: `1px solid ${colors.base.jetGrey100}`,
    boxSizing: 'border-box',
    '& a': {
      ...typography.textSmallCompact,
      color: colors.additional.royalBlue500,
      textDecoration: 'none',
    },
    '& img': {
      display: 'inline-block',
      verticalAlign: 'middle',
    },
  },
  columnsRow: {
    display: 'flex',
    flexDirection: 'row',
    gap: spacing(6),
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
      gap: spacing(3),
    },
  },
  column: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(2),
    flex: 1,
  },
  columnIcon: {
    width: 24,
    height: 24,
    flexShrink: 0,
  },
  columnContent: {
    flex: 1,
  },
});

export default styles;
