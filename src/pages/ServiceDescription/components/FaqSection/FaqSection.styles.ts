import { makeStyles, Theme } from '@material-ui/core';

export const LANDING_TRANSITION_MS = 300;

export const useStyles = makeStyles(({
  colors, spacing, spacing2, typography, transitions,
}: Theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
  },
  faqDescription: {
    marginTop: spacing(3),
  },
  faqDescriptionLanding: {
    marginTop: spacing(1),
  },
  faqList: {
    marginTop: spacing(4),
  },
  faqListLanding: {
    marginTop: spacing2(4),
  },
  accordion: {
    boxShadow: 'none',
    '&:before': {
      display: 'none',
    },
    '&.Mui-expanded': {
      margin: 0,
    },
    borderBottom: `1px solid ${colors.layout.divider300}`,
    borderRadius: 0,
    '&:first-child': {
      borderRadius: 0,
    },
    '&:last-child': {
      borderRadius: 0,
      borderBottom: `1px solid ${colors.layout.divider300}`,
    },
  },
  accordionLanding: {
    backgroundColor: 'transparent',
    borderBottomColor: colors.layout.divider700,
    '&:first-child': {
      borderTop: `1px solid ${colors.layout.divider700}`,
    },
    '&:last-child': {
      borderBottomColor: colors.layout.divider700,
    },
  },
  accordionSummary: {
    minHeight: 0,
    padding: spacing(4, 0),

    '&.Mui-expanded': {
      minHeight: 0,
    },
  },
  accordionSummaryLanding: {
    padding: spacing2(3, 2),
    transition: transitions.create('padding-bottom', { duration: LANDING_TRANSITION_MS }),

    '&.Mui-expanded': {
      paddingBottom: spacing2(2),
    },
    '&:hover $questionLanding, &.Mui-expanded $questionLanding': {
      color: colors.text.accent,
    },
    '&.Mui-expanded $questionLanding': {
      fontFamily: typography.h4.fontFamily,
    },
    '&:hover $accordionSummaryExpandIconLanding': {
      color: colors.icon.accent,
    },
  },
  questionLanding: {
    transition: 'color 0.2s ease',
  },
  accordionSummaryContent: {
    margin: 0,

    '&.Mui-expanded': {
      margin: 0,
    },
  },
  accordionSummaryExpandIcon: {
    margin: 0,
    padding: 0,
    color: colors.icon.accentBright,

    '&.Mui-expanded': {
      transform: 'none',
    },

    '&.Mui-expanded $iconPlus': { display: 'none' },
    '& $iconMinus': { display: 'none' },
    '&.Mui-expanded $iconMinus': { display: 'block' },
  },
  // landing (home page): caret that flips up when the question is open
  accordionSummaryExpandIconLanding: {
    color: colors.icon.primary,
    transition: transitions.create(['color', 'transform'], { duration: transitions.duration.shortest }),
    '&.Mui-expanded': {
      transform: 'rotate(180deg)',
    },
  },
  iconPlus: {},
  iconMinus: {},
  description: {
    marginBottom: spacing(2),
  },
  accordionDetails: {
    display: 'block',
  },
  accordionDetailsLanding: {
    padding: spacing2(0, 2, 3),
    '& p:last-of-type': {
      marginBottom: 0,
    },
  },
}));
