import { createStyles, Theme } from '@material-ui/core';
import { articleCardImage, articleCardContentBase, articleCardRootBase } from 'components/articleCardBase.styles';

const styles = ({
  spacing, borders, colors, shadow, breakpoints,
}: Theme) => {
  const gradientOverlay = {
    content: '""',
    position: 'absolute' as const,
    bottom: 0,
    left: 0,
    right: 0,
    height: spacing(12),
    background: `linear-gradient(to bottom, transparent, ${colors.layout.backgroundPrimary})`,
    pointerEvents: 'none' as const,
    zIndex: 1,
  };

  return createStyles({
    root: {
      ...articleCardRootBase({ spacing, borders, colors }),
      transition: 'box-shadow 0.2s ease',
      '&:hover': {
        boxShadow: shadow.dropShadow400,
      },
      flexDirection: 'row',
      gap: spacing(4.5),
      [breakpoints.down('tabletL')]: {
        flexDirection: 'column',
        gap: spacing(3),
      },
    },
    rootAlwaysVertical: {
      flexDirection: 'column',
      gap: spacing(3),
      flex: 1,
      height: '100%',
      '& $content': {
        flex: '0 0 auto',
      },
    },
    imageWrapper: {
      flex: 1,
      maxWidth: spacing(88),
      borderRadius: borders.radius2,
      overflow: 'hidden',
      aspectRatio: '4/3',
      flexShrink: 0,
      position: 'relative',
      [breakpoints.down('tabletL')]: {
        flex: 'none',
        maxWidth: `calc(100% + ${spacing(6)}px)`,
        width: `calc(100% + ${spacing(6)}px)`,
        marginTop: -spacing(3),
        marginLeft: -spacing(3),
        marginRight: -spacing(3),
        borderRadius: 0,
        borderTopLeftRadius: borders.radius3,
        borderTopRightRadius: borders.radius3,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        '&::after': gradientOverlay,
      },
    },
    imageWrapperAlwaysVertical: {
      flex: 1,
      minHeight: 0,
      aspectRatio: 'auto',
      maxWidth: `calc(100% + ${spacing(6)}px)`,
      width: `calc(100% + ${spacing(6)}px)`,
      marginTop: -spacing(3),
      marginLeft: -spacing(3),
      marginRight: -spacing(3),
      borderRadius: 0,
      borderTopLeftRadius: borders.radius3,
      borderTopRightRadius: borders.radius3,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      '&::after': gradientOverlay,
    },
    image: articleCardImage,
    content: {
      ...articleCardContentBase,
      gap: spacing(3),
    },
    textSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: spacing(1),
    },
    date: {
      color: colors.text.subtle,
    },
    title: {
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      color: colors.text.primary,
      transition: 'color 0.2s ease',
      '$root:hover &': {
        color: colors.navigation.textLink.hovered.text,
      },
    },
    description: {
      color: colors.text.secondary,
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      [breakpoints.up('desktopS')]: {
        WebkitLineClamp: ({ alwaysVertical }: { alwaysVertical?: boolean }) => (alwaysVertical ? 2 : 6),
      },
      [breakpoints.only('tabletL')]: {
        WebkitLineClamp: ({ alwaysVertical }: { alwaysVertical?: boolean }) => (alwaysVertical ? 2 : 6),
      },
    },
    tags: {
      justifyContent: 'flex-start',
    },
  });
};

export default styles;
