import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  colors, spacing2,
}: Theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(2),
  },
  groups: {
    display: 'flex',
    flexDirection: 'column',
  },
  accordion: {
    background: 'transparent',
    borderTop: `1px solid ${colors.layout.divider700}`,
    '&:last-child': {
      borderBottom: `1px solid ${colors.layout.divider700}`,
    },
    '&:before': {
      display: 'none',
    },
    '&.Mui-expanded': {
      margin: 0,
    },
  },
  accordionSummary: {
    minHeight: 0,
    padding: spacing2(3, 2),
    '&.Mui-expanded': {
      minHeight: 0,
      paddingBottom: spacing2(2),
    },
  },
  groupTitleOpen: {
    color: colors.text.accent,
  },
  accordionSummaryContent: {
    margin: 0,
    '&.Mui-expanded': {
      margin: 0,
    },
  },
  accordionSummaryExpandIcon: {
    padding: 0,
    marginRight: 0,
  },
  accordionDetails: {
    padding: spacing2(0, 2, 3),
  },
}));
