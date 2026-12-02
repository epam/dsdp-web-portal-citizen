import { createStyles, Theme } from '@material-ui/core';

const BULLET_SIZE = 6;

const styles = ({ colors, spacing, typography }: Theme) => createStyles({
  blockquote: {
    borderLeft: `4px solid ${colors.pageElements.table.headerDivider}`,
    margin: spacing(0, 0, 2, 0),
    paddingLeft: spacing(2),
    paddingTop: spacing(1),
    paddingBottom: spacing(1),
    ...typography.textRegular,
    fontStyle: 'italic',
  },
  strong: {
    wordBreak: 'break-all',
    display: 'contents',
  },
  table: {
    display: 'block',
    borderCollapse: 'collapse',
    borderSpacing: 0,
    width: '100%',
    color: colors.text.primary,
    overflowX: 'auto',
    ...typography.textRegular,
  },
  th: {
    padding: spacing(2),
    border: `1px solid ${colors.pageElements.table.headerDivider}`,
    fontWeight: 'bold',
    textAlign: 'center',
    verticalAlign: 'inherit',
    backgroundColor: colors.pageElements.table.background,
  },
  td: {
    padding: spacing(2),
    border: `1px solid ${colors.pageElements.table.rowDivider}`,
    verticalAlign: 'inherit',
  },
  image: {
    maxWidth: '100%',
    height: 'auto',
    display: 'block',
  },
  paragraph: {
    whiteSpace: 'pre-wrap',
    marginBottom: spacing(3),
  },
  ul: {
    listStyle: 'none',
    paddingLeft: 0,
    margin: spacing(0, 0, 2, 0),
  },
  ol: {
    listStyle: 'none',
    paddingLeft: 0,
    margin: spacing(0, 0, 2, 0),
    counterReset: 'markdown-ol',
  },
  liContent: {
    flex: 1,
    minWidth: 0,
  },
  li: {
    display: 'flex',
    alignItems: 'flex-start',
    '&::before': {
      content: '""',
      width: BULLET_SIZE,
      height: BULLET_SIZE,
      borderRadius: '50%',
      backgroundColor: colors.additional.purple500,
      flexShrink: 0,
      marginTop: 9,
      marginRight: spacing(2.25),
    },
    'ol > &': {
      position: 'relative',
      paddingLeft: BULLET_SIZE + spacing(2.25),
      counterIncrement: 'markdown-ol',
      '&::before': {
        content: 'counter(markdown-ol) "."',
        position: 'absolute',
        top: 0,
        right: `calc(100% - ${BULLET_SIZE + spacing(2.25) - spacing(0.5)}px)`,
        width: 'auto',
        height: 'auto',
        borderRadius: 0,
        backgroundColor: 'transparent',
        color: colors.additional.purple500,
        font: 'inherit',
        whiteSpace: 'nowrap',
        marginTop: 0,
        marginRight: 0,
      },
    },
  },
});

export default styles;
