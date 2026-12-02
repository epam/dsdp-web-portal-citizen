import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors,
}: Theme) => ({
  contentWrapper: {
    marginTop: spacing(3),
  },
  subtitle: {
    textAlign: 'center',
  },
  additionalInfo: {
    marginTop: spacing(4),
    backgroundColor: colors.base.granite100,
    padding: spacing(2, 3, 2, 3),
    borderRadius: spacing(2),
  },
  viewLogButton: {
    '& button': { paddingLeft: 0 },
  },
  dialogActions: {
    justifyContent: 'center',
    flexDirection: 'row-reverse',
  },
  submitBtn: {
    marginRight: 0,
    marginLeft: spacing(3),
  },
  dialogTitle: {
    paddingRight: 0,
  },
}));
