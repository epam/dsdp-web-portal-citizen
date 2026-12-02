import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, spacing2, colors, breakpoints,
}: Theme) => createStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(7),
  },
  // intro and overview read as one block: tighter than the gap between the sections
  lead: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(4),
  },
  intro: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing2(3),
  },
  introText: {
    '& p:last-child': {
      marginBottom: 0,
    },
  },
  contentWrapper: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) clamp(300px, 30vw, 384px)',
    columnGap: spacing2(5),
    alignItems: 'start',
    marginTop: spacing2(6),
    [breakpoints.down('tabletL')]: {
      gridTemplateColumns: 'minmax(0, 1fr)',
      rowGap: spacing2(6),
    },
  },
  mainContent: {
    [breakpoints.down('tabletL')]: {
      order: 2,
    },
  },
  sidebar: {
    // full row height, so the sticky card has room to travel
    alignSelf: 'stretch',
    [breakpoints.down('tabletL')]: {
      order: 1,
    },
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(2),
    [breakpoints.down('tabletS')]: {
      flexWrap: 'wrap',
      alignItems: 'flex-start',
    },
  },
  metaIconCircle: {
    width: spacing(6),
    height: spacing(6),
    minWidth: spacing(6),
    borderRadius: '50%',
    backgroundColor: colors.additional.purplyBlue500,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.icon.reversedPrimary,
    flexShrink: 0,
  },
  metaDateRow: {
    display: 'flex',
    gap: spacing(1),
    alignItems: 'center',
  },
  metaDateLabel: {
    color: colors.text.secondary,
  },
  metaDate: {
    color: colors.text.secondary,
  },
});

export default styles;
