import { createStyles, Theme } from '@material-ui/core';
import cardSharedStyles from '../cardSharedStyles';

const styles = ({
  spacing, colors, borders, shadow, breakpoints,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    alignItems: 'stretch',
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: borders.radius3,
    backgroundColor: colors.layout.backgroundPrimary,
    cursor: 'pointer',
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: shadow.dropShadow400,
    },
  },
  imageWrapper: {
    width: 176, // design-spec fixed width, not a spacing() multiple
    flexShrink: 0,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: colors.layout.backgroundSecondary,
    borderRadius: `${borders.radius3}px 0 0 ${borders.radius3}px`,
  },
  icon: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 110,
    height: 110,
  },
  iconDefault: {
    objectFit: 'cover',
  },
  title: {
    color: colors.text.primary,
    transition: 'color 0.2s ease',
    '$root:hover &': {
      color: colors.navigation.textLink.hovered.text,
    },
  },
  descriptionText: {
    color: colors.text.secondary,
  },
  tags: {
    marginTop: 'auto',
  },
  rootVertical: {
    flexDirection: 'column',
  },
  justifyCenter: {
    justifyContent: 'center',
  },
  ...cardSharedStyles({
    spacing, colors, borders, breakpoints,
  }),
});

export default styles;
