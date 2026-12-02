import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing2, colors }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing2(1),
    padding: spacing2(5, 3),
    borderTop: `1px solid ${colors.layout.divider700}`,
    borderBottom: `1px solid ${colors.layout.divider700}`,
    // neighbouring items share a single divider line
    '&:not(:first-child)': {
      marginTop: -1,
    },
  },
  value: {
    background: colors.gradients.borderAccent,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
});

export default styles;
