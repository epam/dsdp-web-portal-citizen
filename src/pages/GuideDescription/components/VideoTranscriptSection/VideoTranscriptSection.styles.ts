import { Theme, createStyles } from '@material-ui/core';

export default ({ spacing, borders, colors }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
  },
  accordionWrapper: {
    borderRadius: borders.radius3,
    border: `1px solid ${colors.layout.divider300}`,
    overflow: 'hidden',
    padding: `calc(${spacing(2)}px - 1px) ${spacing(3)}px`,
    '&:hover': {
      border: `1px solid ${colors.layout.divider500}`,
    },
  },
  accordion: {
    boxShadow: 'none',
    '&::before': {
      display: 'none',
    },
    '&.Mui-expanded': {
      margin: 0,
    },
    '& .MuiAccordionSummary-root': {
      padding: 0,
      minHeight: 'auto',
    },
    '& .MuiAccordionSummary-root.Mui-expanded': {
      paddingBottom: spacing(2),
      borderBottom: `1px solid ${colors.layout.divider300}`,
      minHeight: 'auto',
    },
    '& .MuiAccordionSummary-content': {
      margin: 0,
    },
    '& .MuiAccordionSummary-content.Mui-expanded': {
      margin: 0,
    },
    '& .MuiAccordionDetails-root': {
      padding: spacing(3, 0, 0),
    },
    '& .MuiAccordionSummary-expandIcon': {
      color: colors.icon.accentBright,
    },
  },
  transcriptList: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2.25),
  },
  timelineItem: {
    display: 'flex',
    flexDirection: 'row',
  },
  timestamp: {
    width: spacing(7),
    minWidth: spacing(7),
    flexShrink: 0,
    marginRight: spacing(1),
    color: colors.text.subtle,
    fontSize: 16,
    lineHeight: 1.125,
    textAlign: 'center' as const,
    paddingTop: spacing(0.25),
  },
  itemText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(0.75),
    flex: 1,
    minWidth: 0,
  },
  speaker: {
    fontWeight: 600,
    fontSize: 16,
    lineHeight: 1.125,
    color: colors.text.primary,
  },
  transcriptText: {
    fontSize: 16,
    lineHeight: 1.5,
    color: colors.text.secondary,
    wordBreak: 'break-word' as const,
  },
});
