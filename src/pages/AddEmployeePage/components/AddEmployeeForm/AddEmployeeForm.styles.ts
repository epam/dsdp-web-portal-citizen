import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors, typography,
}: Theme) => ({
  input: {
    '& label': {
      ...typography.accentMedium,
      color: `${colors.text.primary} !important`,
      position: 'static',
      transform: 'none',
      height: 'auto',
    },
    '& .MuiInputBase-formControl': {
      marginTop: spacing(1),
    },
  },
  idCardInput: {
    marginTop: spacing(1),
    maxWidth: spacing(60),
    '& ~ [class*="Description-descriptionBox"]': {
      paddingLeft: 0,
    },
    '& ~ [class*="Input-errorBox"]': {
      paddingLeft: 0,
    },
  },
  personalId: {
    marginTop: spacing(7),
    maxWidth: spacing(60),
    '& ~ [class*="Description-descriptionBox"]': {
      paddingLeft: 0,
    },
    '& ~ [class*="Input-errorBox"]': {
      paddingLeft: 0,
    },
  },
  search: {
    marginTop: spacing(8),
  },
}));
