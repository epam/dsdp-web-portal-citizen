import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, borders, colors, breakpoints,
}: Theme) => createStyles({
  title: {
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  contentContainer: {
    maxWidth: 792,
    width: '100%',
    margin: '0 auto',
    marginTop: spacing(6),
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(6),
  },
  block1: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    paddingBottom: spacing(6),
    borderBottom: `1px solid ${colors.layout.divider300}`,
  },
  description: {
    lineHeight: '30px',
  },
  poster: {
    width: '100%',
    borderRadius: borders.radius3,
    display: 'block',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    [breakpoints.down('tabletS')]: {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: spacing(2.25),
    },
  },
  authorBlock: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    gap: spacing(2),
  },
  authorInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(0.5),
  },
  publishedAtLabel: {
    color: colors.text.secondary,
  },
  authorAvatar: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    objectFit: 'cover' as const,
    display: 'block',
  },
  tagsContainer: {
    justifyContent: 'flex-end',
    [breakpoints.down('tabletS')]: {
      flex: 'none',
      width: '100%',
      justifyContent: 'flex-start',
    },
  },
  authorAvatarFallback: {
    flexShrink: 0,
    '& .IconContainer-root': {
      width: 36,
      height: 36,
    },
  },
  moreArticlesWrapper: {},
});

export default styles;
