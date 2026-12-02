import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ colors, spacing }: Theme) => ({
  container: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing(2),
  },
  icon: {
    flex: 0,
    color: colors.text.secondary,
    marginTop: spacing(0.5),
    display: 'flex',
  },
  text: {
    flex: '1 1 auto',
    width: '0',
  },
  label: {
    color: colors.pageElements.tag.enabled.text,
    fontWeight: 600,
  },
  labelPlain: {
    color: colors.text.secondary,
    fontWeight: 'inherit',
  },
  value: {
    display: 'block',
    color: colors.text.primary,
    maxWidth: '100%',
  },
  truncated: {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  email: {
    color: colors.additional.blue500,
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
  link: {
    color: colors.additional.blue500,
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
  phone: {
    color: 'inherit',
    textDecoration: 'none',
  },
  valuePlain: {
    '&$email, &$link': {
      color: colors.text.primary,
      textDecoration: 'underline',
    },
  },
}));
