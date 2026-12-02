import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing }: Theme) => createStyles({
  tabsContainer: {
    marginTop: spacing(6),
    marginBottom: spacing(6),
    '& .Mui-selected': {
      background: 'none',
    },
  },
  tabRoot: {
    '&:hover': {
      background: 'none',
    },
  },
});

export default styles;
