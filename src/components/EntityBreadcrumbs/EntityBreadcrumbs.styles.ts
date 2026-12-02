import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing2, colors, typography, borders, breakpoints,
}: Theme) => createStyles({
  root: {
    // the 20px text line sits 56px under the header and 8px above the page title
    marginTop: spacing2(7),
    marginBottom: spacing2(1),
    // the list items inherit a 24px body line height, which would make the block taller than the text
    '& .MuiBreadcrumbs-li': {
      display: 'flex',
      lineHeight: typography.textSmall.lineHeight,
    },
    '& .MuiBreadcrumbs-separator': {
      ...typography.textSmall,
      color: colors.text.secondary,
      margin: spacing2(0, 1),
    },
    [breakpoints.down('tabletL')]: {
      // tablet and mobile frames: 48px between the header divider and the breadcrumb text
      marginTop: spacing2(6),
      '& .MuiBreadcrumbs-ol': {
        flexWrap: 'nowrap',
        overflow: 'hidden',
      },
      '& .MuiBreadcrumbs-li:last-child': {
        minWidth: 0,
        overflow: 'hidden',
      },
    },
  },
  breadcrumbLink: {
    ...typography.linkSmall,
    color: colors.text.primary,
    background: 'none',
    border: 'none',
    // the padding is the hover area only, the negative margin keeps the layout at the 20px text line
    padding: spacing2(0.5, 0.25),
    margin: spacing2(-0.5, -0.25),
    borderRadius: borders.radius1,
    cursor: 'pointer',
    minWidth: 24,
    '&:hover': {
      backgroundColor: colors.controls.buttonIcon.hovered.hoverArea,
      color: colors.navigation.textLink.hovered.text,
    },
    '&:active': {
      backgroundColor: colors.controls.buttonIcon.pressed.hoverArea,
      color: colors.additional.royalBlue700,
    },
    [breakpoints.down('tabletL')]: {
      whiteSpace: 'nowrap',
      flexShrink: 0,
    },
  },
  breadcrumbCurrent: {
    ...typography.textSmall,
    color: colors.text.secondary,
    padding: spacing2(0.5, 0.25),
    margin: spacing2(-0.5, -0.25),
    minWidth: 24,
    display: 'inline-block',
    [breakpoints.down('tabletL')]: {
      display: 'block',
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  },
});

export default styles;
