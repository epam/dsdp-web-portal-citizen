import { makeStyles, Theme } from '@material-ui/core';

export const useStyles = makeStyles(({
  spacing, colors, borders, breakpoints,
}: Theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    marginBottom: spacing(6),
  },
  meta: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing(3),
  },
  authorBlock: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
  },
  iconCircle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing(8),
    height: spacing(8),
    borderRadius: '50%',
    flexShrink: 0,
    backgroundColor: colors.additional.purple500,
  },
  authorText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(0.5),
  },
  metaLine: {
    display: 'flex',
    flexDirection: 'row',
    gap: spacing(1.5),
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.75),
  },
  metaLabel: {
    color: colors.text.subtle,
  },
  metaValue: {
    color: colors.text.primary,
  },
  categories: {
    flexShrink: 1,
    minWidth: 0,
    maxWidth: '100%',
  },
  picture: {
    width: '100%',
    borderRadius: borders.radius3,
    display: 'block',
    objectFit: 'cover' as const,
    maxHeight: 480,
  },
  videoPlayer: {
    width: '100%',
    borderRadius: borders.radius3,
    overflow: 'hidden',
    aspectRatio: '16 / 9',
    backgroundColor: colors.base.jetGrey800,
    '& iframe': {
      width: '100%',
      height: '100%',
      display: 'block',
      border: 'none',
    },
  },
  description: {
    color: colors.text.primary,
    lineHeight: '30px',
    [breakpoints.down('tabletS')]: {
      fontSize: 16,
    },
  },
}));
