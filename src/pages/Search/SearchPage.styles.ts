import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  pageContent: {
    maxWidth: spacing(216),
  },
  titleRow: {
    marginBottom: spacing(6),
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: `minmax(0, 1fr) ${spacing(64)}px`,
    gap: spacing(8),
    alignItems: 'flex-start',
    [breakpoints.down('tabletL')]: {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },
  resultsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(8),
    minWidth: 0,
  },
  searchControls: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(4),
  },
  sidebarColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(6),
  },
  resultsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(6),
  },
  showMoreWrapper: {
    display: 'flex',
    justifyContent: 'center',
    paddingTop: spacing(2),
  },
  errorWrapper: {
    '& [data-xpath="public-error"]': {
      minHeight: 'unset',
      paddingBottom: 0,
    },
  },
});

export default styles;
