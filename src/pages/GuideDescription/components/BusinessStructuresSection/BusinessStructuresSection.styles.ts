import { Theme, createStyles } from '@material-ui/core';

export default ({ spacing, borders, colors }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
  },
  accordionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2),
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
});
