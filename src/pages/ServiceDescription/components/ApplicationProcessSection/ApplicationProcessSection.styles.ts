import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  borders, colors, spacing, spacing2,
}: Theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
  },
  stepsGradient: {
    background: [
      'linear-gradient(180deg,',
      `${colors.additional.royalBlue100} 0%,`,
      `${colors.additional.royalBlue50} 50%,`,
      `${colors.layout.backgroundPrimary} 100%)`,
    ].join(' '),
    borderRadius: borders.radius2,
    padding: spacing2(3),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(3),
  },
  stepContainer: {
    display: 'flex',
    flexDirection: 'column',
  },
  stepRow: {
    display: 'flex',
    gap: spacing2(2),
  },
  stepLeft: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  stepCircle: {
    width: spacing2(4.5),
    height: spacing2(4.5),
    minWidth: spacing2(4.5),
    minHeight: spacing2(4.5),
    borderRadius: '50%',
    backgroundColor: colors.additional.purplyBlue500,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.icon.reversedPrimary,
    flexShrink: 0,
  },
  stepConnector: {
    flex: 1,
    width: 2,
    backgroundColor: colors.layout.divider300,
    marginTop: spacing(1),
    marginBottom: 0,
  },
  stepContent: {
    flex: 1,
    paddingBottom: spacing2(3),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
    '& ul': {
      margin: 0,
      gap: spacing2(1),
      display: 'flex',
      flexDirection: 'column',
    },
    // step bullets are plain text colour in the design, not the Markdown accent dots
    '& li::before': {
      backgroundColor: colors.text.primary,
    },
  },
  description: {
    '& p:last-child': {
      marginBottom: 0,
    },
  },
  stepContentLast: {
    paddingBottom: 0,
  },
}));
