import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors, breakpoints }: Theme) => createStyles({
  metaRow: {
    maxWidth: 792,
    width: '100%',
    margin: '0 auto',
    marginTop: spacing(3),
    marginBottom: spacing(6),
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing(2),
    [breakpoints.down('tabletS')]: {
      alignItems: 'flex-start',
      gap: spacing(3),
    },
  },
  updatedOnLabel: {
    color: colors.text.subtle,
  },
  contentContainer: {
    maxWidth: 792,
    width: '100%',
    margin: '0 auto',
    marginTop: spacing(6),
    [breakpoints.down('tabletS')]: {
      marginTop: spacing(4),
    },
  },
});

export default styles;
