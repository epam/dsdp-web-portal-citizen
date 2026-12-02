import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  borders, breakpoints, colors, spacing, spacing2,
}: Theme) => ({
  container: {
    backgroundColor: colors.additional.royalBlue100,
    borderRadius: borders.radius2,
    padding: `${spacing(3)}px ${spacing(4)}px`,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing(4),
  },
  containerContact: {
    backgroundColor: colors.layout.backgroundTertiary,
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: borders.radiusZero,
    padding: spacing(4),
    gap: spacing2(1),
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
  },
  title: {
    flex: 1,
  },
  titleContact: {
    flex: 'none',
    color: colors.text.secondary,
  },
  linkWrapper: {
    whiteSpace: 'nowrap',
    flexShrink: 0,
    '&:hover': {
      textDecoration: 'none',
    },
  },
  linkWrapperContact: {
    marginLeft: 'auto',
    [breakpoints.down('tabletS')]: {
      marginLeft: 0,
    },
  },
  emailLink: {
    color: colors.additional.royalBlue500,
  },
  emailLinkContact: {
    color: colors.text.primary,
    whiteSpace: 'normal',
    overflowWrap: 'anywhere',
    textDecoration: 'underline',
  },
}));
