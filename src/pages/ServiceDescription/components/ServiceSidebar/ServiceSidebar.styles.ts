import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  borders, breakpoints, colors, spacing2,
}: Theme) => ({
  sidebar: {
    position: 'sticky',
    top: spacing2(5),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
    backgroundColor: colors.layout.backgroundSecondary,
    borderRadius: borders.radiusZero,
    border: `2px solid ${colors.layout.divider300}`,
    padding: spacing2(4, 3),
    [breakpoints.down('tabletS')]: {
      padding: spacing2(4, 2),
    },
  },
  logo: {
    maxHeight: spacing2(7),
    width: 'auto',
    objectFit: 'contain',
    alignSelf: 'flex-start',
  },
  // tablet and mobile: a medium button of a fixed design width instead of a full-width one
  ctaCompact: {
    alignSelf: 'flex-start',
    '& .MuiButton-root': {
      minWidth: spacing2(31.5),
      minHeight: spacing2(5.5),
    },
  },
  detailsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
  },
  detailValue: {
    color: colors.text.primary,
  },
  helpdeskSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
  },
  link: {
    color: colors.text.primary,
    textDecoration: 'none',
    '& $detailValue': {
      color: colors.additional.blue500,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '100%',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
    '&.linkPhone $detailValue': {
      color: 'inherit',
    },
  },
}));
