import { createStyles, Theme } from '@material-ui/core/styles';

const styles = ({ colors, spacing }: Theme) => createStyles({
  description: {
    color: colors.text.primary,
    marginTop: spacing(2),
  },
  content: {
    paddingTop: 0,
  },
});

export default styles;
