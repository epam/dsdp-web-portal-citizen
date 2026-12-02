import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing }: Theme) => createStyles({
  addEmployeeBtn: {
    marginTop: spacing(2),
  },
  list: {
    display: 'grid',
    gap: spacing(2),
    marginTop: spacing(6),
  },
  emptyStateImg: {
    width: spacing(10),
    height: spacing(10),
    objectFit: 'contain',
    marginBottom: spacing(2),
  },
});

export default styles;
