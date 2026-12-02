import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors, borders, spacing }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(2 / 3),
    maxWidth: '84%',
  },
  user: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  assistant: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '100%',
    padding: spacing(1.5, 2.5),
    borderRadius: borders.radius2,
    overflowWrap: 'anywhere',
  },
  userBubble: {
    whiteSpace: 'pre-wrap',
    background: colors.base.primary,
    borderBottomRightRadius: borders.radiusHalfBlock,
  },
  assistantBubble: {
    background: colors.layout.backgroundTertiary,
    borderBottomLeftRadius: borders.radiusHalfBlock,
    // Markdown blocks carry page-level spacing; tighten it inside a bubble
    '& p, & ul, & ol': {
      marginBottom: spacing(1),
    },
    '& > :last-child': {
      marginBottom: 0,
    },
  },
  errorBubble: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing(1),
    alignSelf: 'flex-start',
    padding: spacing(1.5, 2.5),
    borderRadius: borders.radius2,
    border: `1px solid ${colors.additional.red500}`,
  },
  errorText: {
    color: colors.additional.red500,
  },
  retryLink: {
    padding: 0,
    '&:focus-visible': {
      outline: `2px solid ${colors.base.primary}`,
      outlineOffset: 2,
    },
  },
  retryTitle: {
    color: colors.additional.red500,
    textDecoration: 'underline',
  },
});

export default styles;
