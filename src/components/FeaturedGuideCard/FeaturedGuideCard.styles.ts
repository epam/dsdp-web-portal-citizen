import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, borders, colors, breakpoints, shadow,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'row',
    gap: spacing(4.5),
    padding: spacing(3),
    borderRadius: borders.radius3,
    border: `1px solid ${colors.layout.divider300}`,
    backgroundColor: colors.layout.backgroundPrimary,
    overflow: 'hidden',
    cursor: 'pointer',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: shadow.dropShadow400,
    },
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
      gap: spacing(3),
    },

  },
  imageWrapper: {
    flex: 1,
    height: 396,
    borderRadius: borders.radius2,
    overflow: 'hidden',
    flexShrink: 0,
    [breakpoints.down('tabletL')]: {
      height: 'auto',
      aspectRatio: '4 / 3',
      flex: 'none',
      width: `calc(100% + ${spacing(6)}px)`,
      marginTop: -spacing(3),
      marginLeft: -spacing(3),
      marginRight: -spacing(3),
      borderRadius: 0,
      borderTopLeftRadius: borders.radius3,
      borderTopRightRadius: borders.radius3,
    },
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  content: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    padding: spacing(1.5, 0),
    alignSelf: 'stretch',
  },
  top: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(3),
    flex: 1,
  },
  iconBadge: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing(8),
    height: spacing(8),
    borderRadius: '50%',
    backgroundColor: colors.additional.royalBlue150,
    flexShrink: 0,
    '& svg, & img': {
      width: spacing(4),
      height: spacing(4),
      objectFit: 'contain',
    },
    '& svg path': {
      fill: colors.additional.purple500,
      stroke: colors.additional.purple500,
    },
  },
  textSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(0.75),
  },
  timeToRead: {
    color: colors.text.subtle,
  },
  title: {
    color: colors.text.primary,
    transition: 'color 0.2s ease',
    '$root:hover &': {
      color: colors.navigation.textLink.hovered.text,
    },
  },
  description: {
    color: colors.text.secondary,
    display: '-webkit-box',
    WebkitLineClamp: 4,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    [breakpoints.up('desktopS')]: {
      WebkitLineClamp: 6,
    },
  },
  tags: {
    minWidth: 0,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: spacing(2.25),
  },
});

export default styles;
