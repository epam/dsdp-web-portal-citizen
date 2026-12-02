import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors, spacing }: Theme) => createStyles({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing(1),
    minWidth: spacing(8),
    maxWidth: '100%',
    padding: spacing(1, 2),
    borderRadius: colors.pageElements.tag.enabled.corner,
    boxSizing: 'border-box',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    backgroundColor: colors.pageElements.tag.enabled.fill,
    color: colors.pageElements.tag.enabled.text,
    '& p': {
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
  },
  icon: {
    flexShrink: 0,
    color: colors.pageElements.tag.enabled.text,
  },
});

export default styles;
