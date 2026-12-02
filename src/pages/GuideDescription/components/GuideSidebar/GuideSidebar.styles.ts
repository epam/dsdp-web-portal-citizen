import { Theme, createStyles } from '@material-ui/core';

export default ({ spacing, colors, borders }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
  },
  nextStepBox: {
    position: 'relative' as const,
    overflow: 'hidden',
    borderRadius: borders.radius3,
    backgroundColor: colors.additional.purple500,
    padding: spacing(3.75, 3),
  },
  nextStepBg: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    display: 'block',
  },
  nextStepContent: {
    position: 'relative' as const,
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    paddingTop: spacing(12),
  },
  nextStepText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2.25),
  },
  // Custom design values: no Typography variant matches fontSize 30 / lineHeight 36px
  nextStepTitle: {
    fontSize: 30,
    fontWeight: 500,
    lineHeight: '36px',
    color: colors.base.white,
  },
  // Custom design values: no Typography variant matches fontSize 18 / lineHeight 30px
  nextStepDescription: {
    fontSize: 18,
    lineHeight: '30px',
    color: colors.base.white,
    opacity: 0.87,
  },
  ctaButton: {
    '& .MuiButtonBase-root': {
      width: '100%',
      backgroundColor: colors.base.white,
      color: colors.text.accentBright,
      borderRadius: 24, // pill radius — no matching borders token
      padding: spacing(1.5, 3.75),
      cursor: 'pointer',
      '& .MuiButton-label': {
        fontSize: 16,
        fontWeight: 600,
        lineHeight: '24px',
      },
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
      },
    },
  },
  tocBox: {
    borderRadius: borders.radius3,
    border: `1px solid ${colors.layout.divider300}`,
    overflow: 'hidden',
    paddingTop: spacing(3.75),
    paddingBottom: spacing(3.75),
    display: 'flex',
    flexDirection: 'column',
  },
  tocItem: {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
    paddingLeft: spacing(8),
    paddingRight: spacing(3),
    paddingTop: spacing(1.5),
    paddingBottom: spacing(1.5),
    cursor: 'pointer',
    userSelect: 'none',
    '&::before': {
      content: '""',
      position: 'absolute' as const,
      left: spacing(4),
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: colors.layout.divider300,
      transition: 'background-color 0.2s ease-in-out, width 0.2s ease-in-out',
    },
  },
  tocItemActive: {
    '&::before': {
      width: 2,
      backgroundColor: colors.additional.purple500,
    },
  },
  tocItemText: {
    flex: 1,
    color: colors.text.accent,
  },
  tocItemTextActive: {
    color: colors.additional.purple500,
  },
});
