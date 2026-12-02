import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
  },
  typeLabel: {
    padding: '3px 0',
    color: colors.text.secondary,
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(0.75),
  },
  titleLink: {
    background: 'transparent',
    border: 'none',
    padding: 0,
    margin: 0,
    cursor: 'pointer',
    textAlign: 'left',
    color: colors.text.primary,
    textDecoration: 'none',
    overflowWrap: 'anywhere',
    '&:hover': {
      color: colors.additional.royalBlue500,
      textDecoration: 'underline',
    },
  },
  description: {
    color: colors.text.secondary,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    overflowWrap: 'anywhere',
  },
  match: {
    backgroundColor: 'rgba(222, 190, 33, 0.24)',
    color: 'inherit',
    padding: 0,
  },
});

export default styles;
