import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing,
}: Theme) => ({
  contentWrapper: {
    marginTop: spacing(3),
  },
  subtitle: { marginTop: spacing(4), marginBottom: spacing(2) },
  dialogActions: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-end',
  },
  submitBtn: {
    marginRight: 0,
    marginLeft: spacing(3),
  },
  dialogTitle: {
    paddingRight: 0,
  },
  dialogContent: {
    overflow: 'visible',
  },
  paper: {
    overflow: 'visible',
  },
  datesContainer: {
    display: 'grid',
    gridTemplateColumns: 'max-content max-content max-content',
    rowGap: spacing(3),
    columnGap: spacing(2),
    alignItems: 'center',
    marginBottom: spacing(8),
  },
  datePickerRow: {
    display: 'contents',
  },
  datePickerLabel: {
    gridColumn: 1,
  },
  permissionPeriodLabel: {
    marginTop: spacing(4),
    marginBottom: spacing(3),
  },
}));
