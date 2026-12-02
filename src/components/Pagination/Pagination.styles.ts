import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, colors, borders, typography,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(1.5),
    marginTop: spacing(4),
  },
  navButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing(3),
    height: spacing(3),
    border: 'none',
    borderRadius: borders.radius3,
    backgroundColor: 'transparent',
    cursor: 'pointer',
    padding: 0,
    color: colors.additional.royalBlue700,
    '&:disabled': {
      opacity: 0.3,
      cursor: 'default',
    },
    '&:hover:not(:disabled)': {
      backgroundColor: colors.layout.divider300,
    },
  },
  pageButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: spacing(6),
    height: spacing(6),
    border: '1px solid transparent',
    borderRadius: 17,
    backgroundColor: 'transparent',
    cursor: 'pointer',
    padding: spacing(0.75),
    ...typography.textSmall,
    fontWeight: 400,
    color: colors.additional.royalBlue700,
    '&:hover': {
      backgroundColor: colors.layout.divider300,
    },
  },
  pageButtonActive: {
    backgroundColor: colors.additional.blue500,
    border: `1px solid ${colors.additional.blue500}`,
    color: colors.base.white,
    fontWeight: 600,
    '&:hover': {
      backgroundColor: colors.additional.blue500,
    },
    cursor: 'default',
  },
  ellipsis: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 36,
    height: 36,
    ...typography.textSmall,
    color: colors.text.secondary,
    userSelect: 'none',
  },
});

export default styles;
