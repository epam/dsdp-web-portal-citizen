import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({ breakpoints, spacing, spacing2 }: Theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(6),
  },
  containerCompact: {
    gap: spacing2(4),
  },
  headerCompact: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(1),
  },
  description: {
    marginTop: spacing(1),
  },
  grid: {
    margin: spacing(-3, -4, -3, -4),
  },
  gridCompact: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    columnGap: spacing2(5),
    rowGap: spacing2(4),
    [breakpoints.up('tabletL')]: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
    },
  },
  benefitItemWrapper: {
    padding: spacing(3, 4),
  },
  benefitItem: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(3),
  },
  benefitItemCompact: {
    gap: spacing2(1.5),
  },
  benefitText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(1),
  },
  benefitTextCompact: {
    gap: 0,
  },
  // the title line is as tall as the icon, so the text below starts under the icon
  benefitTitleCompact: {
    display: 'flex',
    alignItems: 'center',
    minHeight: spacing(5),
  },
}));
