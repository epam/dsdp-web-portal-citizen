import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors, transitions,
}: Theme) => ({
  header: {
    display: 'flex',
    cursor: 'pointer',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing(2),
    marginTop: spacing(2),
    borderTop: `1px solid ${colors.layout.divider300}`,
  },
  headerEmpty: {
    cursor: 'default',
  },
  caretIcon: {
    flexShrink: 0,
    transition: 'transform 0.2s ease',
  },
  caretIconUp: {
    transform: 'rotate(180deg)',
  },
  servicesContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2),
    overflow: 'hidden',
    maxHeight: 0,
    opacity: 0,
    marginTop: 0,
    transition: transitions.create(['opacity', 'max-height', 'margin-top']),
  },
  servicesContainerOpen: {
    maxHeight: spacing(500),
    opacity: 1,
    marginTop: spacing(2),
  },
  serviceItem: {
    display: 'flex',
    gap: spacing(1),
    alignItems: 'flex-start',
  },
  serviceItemSeparator: {
    flexShrink: 0,
    lineHeight: 1.5,
  },
  serviceItemContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(1),
  },
  serviceItemPeriod: {
    color: colors.text.secondary,
    display: 'flex',
    gap: spacing(1),
  },
}));
