import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors, breakpoints, typography,
}: Theme) => ({
  container: {
    width: '690px',
    maxWidth: '100%',
    [breakpoints.down('tabletL')]: {
      width: '100%',
    },
  },
  field: {
    marginBottom: spacing(6),
  },
  input: {
    '& label': {
      ...typography.mobileH3,
      color: `${colors.text.primary} !important`,
      top: -spacing(2),
    },
  },
  termsCheckbox: {
    marginRight: 0,
  },
  submitBtn: {
    marginTop: spacing(6),
  },
  recaptchaNotice: {
    marginTop: spacing(3),
  },
  recaptchaLink: {
    ...typography.linkTiny,
    // Same colour as the notice, only the underline sets the links apart
    color: 'inherit',
    '&:hover': {
      color: colors.navigation.textLink.hovered.text,
    },
  },
}));
