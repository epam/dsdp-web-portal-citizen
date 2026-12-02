import { createStyles, Theme } from '@material-ui/core';
import { articleCardImage, articleCardContentBase, articleCardRootBase } from 'components/articleCardBase.styles';

const styles = ({
  spacing, borders, colors, shadow, breakpoints,
}: Theme) => createStyles({
  root: {
    ...articleCardRootBase({ spacing, borders, colors }),
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: shadow.dropShadow400,
    },
    flexDirection: 'row',
    gap: spacing(3),
    alignItems: 'flex-start',
    maxWidth: spacing(98),
    height: '100%',
    [breakpoints.down('tabletL')]: {
      flexDirection: 'column',
    },
  },
  imageWrapper: {
    flex: 1,
    maxWidth: 216,
    aspectRatio: '4/3',
    borderRadius: borders.radius2,
    overflow: 'hidden',
    [breakpoints.down('tabletL')]: {
      maxWidth: 'none',
      width: '100%',
      aspectRatio: '4/3',
      flex: 'none',
    },
  },
  imageWrapperCarousel: {
    flex: 'none',
    maxWidth: 'none',
    height: spacing(27),
    [breakpoints.down('tabletL')]: {
      height: 'auto',
    },
  },
  rootCarousel: {
    [breakpoints.up('tabletS')]: {
      width: spacing(90),
      maxWidth: spacing(90),
    },
  },
  rootTabletCarousel: {
    flexDirection: 'column',
    width: 268,
    maxWidth: 268,
    gap: 0,
  },
  imageWrapperTabletCarousel: {
    flex: 'none',
    maxWidth: 'none',
    width: '100%',
    aspectRatio: '4/3',
    height: 'auto',
  },
  image: articleCardImage,
  content: {
    ...articleCardContentBase,
    gap: spacing(2),
  },
  textSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(1),
    overflow: 'hidden',
    [breakpoints.down('tabletS')]: {
      height: 'auto',
    },
  },
  date: {
    color: colors.text.subtle,
    flexShrink: 0,
    width: '100%',
    textAlign: 'left',
  },
  title: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    textOverflow: 'ellipsis',
    textAlign: 'left',
    color: colors.text.primary,
    transition: 'color 0.2s ease',
    '$root:hover &': {
      color: colors.navigation.textLink.hovered.text,
    },
  },
  tags: {
    justifyContent: 'flex-start',
  },
});

export default styles;
