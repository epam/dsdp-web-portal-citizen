import { createStyles, Theme } from '@material-ui/core/styles';

const styles = ({
  spacing2, colors, typography,
}: Theme) => createStyles({
  root: {
    ...typography.accentRegularCompact,
    position: 'relative',
    color: colors.navigation.publicHeaderLink.enabled.name,
    transition: 'color 0.2s ease',
    // dot between neighbouring items, centered in the gap of the parent flex row
    '&:not(:first-child)::before': {
      content: '"·"',
      position: 'absolute',
      left: -spacing2(2.5),
      width: spacing2(1),
      textAlign: 'center',
      color: colors.text.primary,
    },
    '&:hover': {
      color: colors.navigation.publicHeaderLink.hovered.name,
    },
    ...(colors.navigation.publicHeaderLink.pressed && {
      '&:active': {
        color: colors.navigation.publicHeaderLink.pressed.name,
      },
    }),
  },
  selected: {
    color: colors.navigation.publicHeaderLink.selected.name,
    textDecoration: 'underline',
    textUnderlinePosition: 'from-font',
  },
});

export default styles;
