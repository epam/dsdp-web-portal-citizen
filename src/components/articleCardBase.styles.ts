import type { Theme } from '@material-ui/core';

type ArticleCardRootTheme = Pick<Theme, 'spacing' | 'borders' | 'colors'>;

export const articleCardImage = {
  width: '100%',
  height: '100%',
  objectFit: 'cover' as const,
  display: 'block',
};

export const articleCardContentBase = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column' as const,
  justifyContent: 'space-between',
  alignSelf: 'stretch',
};

export const articleCardRootBase = ({ spacing, borders, colors }: ArticleCardRootTheme) => ({
  display: 'flex',
  padding: spacing(3),
  backgroundColor: colors.layout.backgroundPrimary,
  border: `1px solid ${colors.layout.divider300}`,
  borderRadius: borders.radius3,
  overflow: 'hidden',
  cursor: 'pointer',
  width: '100%',
  boxSizing: 'border-box' as const,
});
