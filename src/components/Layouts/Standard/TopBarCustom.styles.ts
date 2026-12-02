import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, colors,
}: Theme) => createStyles({
  root: {
    overflow: 'hidden',
    padding: spacing(3, 0, 3, 0),
    margin: spacing(0, 6),
    display: 'grid',
    gridTemplateColumns: '1fr 90px',
    gridColumnGap: spacing(4),
    alignItems: 'center',
    borderBottom: `1px solid ${colors.layout.divider300}`,
  },
});

export default styles;
