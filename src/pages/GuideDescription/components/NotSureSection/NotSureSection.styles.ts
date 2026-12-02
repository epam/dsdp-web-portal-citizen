import { Theme, createStyles } from '@material-ui/core';

export default ({
  spacing, borders, colors, shadow, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: spacing(3),
    [breakpoints.down('tabletS')]: {
      gridTemplateColumns: '1fr',
    },
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    borderRadius: borders.radius3,
    border: `1px solid ${colors.layout.divider300}`,
    backgroundColor: colors.base.white,
    overflow: 'hidden',
    // No cursor or transition by default
  },
  cardClickable: {
    cursor: 'pointer',
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: shadow.dropShadow200,
    },
  },
  cardImageWrapper: {
    position: 'relative',
    height: 240, // fixed design spec height — not a spacing value
    flexShrink: 0,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
    display: 'block',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: spacing(9),
    background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, ${colors.base.white} 100%)`,
    pointerEvents: 'none' as const,
  },
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    padding: spacing(3),
    flex: 1,
  },
  cardContentWithImage: {
    marginTop: -spacing(9),
    position: 'relative',
    zIndex: 1,
    backgroundColor: colors.base.white,
  },
  cardText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2.25),
  },
  cardLinks: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing(1),
    marginTop: 'auto',
  },
});
