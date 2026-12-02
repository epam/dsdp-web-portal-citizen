import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { ClassNameMap } from '@material-ui/core/styles/withStyles';
import { Carousel as ResponsiveCarousel } from 'react-responsive-carousel';
import type {
  AnimationHandler,
  CarouselProps as ResponsiveCarouselProps,
  StopSwipingHandler,
  SwipeAnimationHandler,
} from 'react-responsive-carousel/lib/ts/components/Carousel/types';

import 'react-responsive-carousel/lib/styles/carousel.min.css';
import styles from './Carousel.styles';

const useStyles = makeStyles(styles, { name: 'Carousel' });

interface CarouselProps {
  children: React.ReactNode[];
  customClasses?: Partial<ClassNameMap<keyof ReturnType<typeof styles>>>,
  selectedItem?: number;
  onChange?: (index: number) => void;
  centerSlidePercentage?: number;
  slideAlignment?: 'center' | 'start';
}

type StartAlignedPositionProps = Pick<ResponsiveCarouselProps, 'centerSlidePercentage' | 'children'>;

const getTranslateStyle = (position: number) => {
  const transform = `translate3d(${position}%, 0, 0)`;

  return {
    WebkitTransform: transform,
    msTransform: transform,
    OTransform: transform,
    transform,
  };
};

const getStartAlignedPosition = (index: number, props: StartAlignedPositionProps) => {
  const itemsCount = React.Children.count(props.children);
  const centeredPosition = -index * props.centerSlidePercentage;
  const maxPositionWithoutGap = Math.max(0, (itemsCount * props.centerSlidePercentage) - 100);

  return Math.max(-maxPositionWithoutGap, centeredPosition);
};

const startAlignedAnimationHandler: AnimationHandler = (props, state) => {
  const currentPosition = getStartAlignedPosition(state.selectedItem, props);
  const transitionTime = `${props.transitionTime}ms`;
  const itemListStyle = {
    ...getTranslateStyle(currentPosition),
    ...(!state.swiping ? {
      WebkitTransitionDuration: transitionTime,
      MozTransitionDuration: transitionTime,
      OTransitionDuration: transitionTime,
      transitionDuration: transitionTime,
      msTransitionDuration: transitionTime,
    } : {}),
  };

  return { itemListStyle };
};

const startAlignedSwipeAnimationHandler: SwipeAnimationHandler = (
  delta,
  props,
  state,
  setState,
) => {
  const axisDelta = delta.x;
  const currentPosition = getStartAlignedPosition(state.selectedItem, props);
  const finalBoundary = getStartAlignedPosition(React.Children.count(props.children) - 1, props);

  let handledDelta = axisDelta;

  if (currentPosition === 0 && axisDelta > 0) {
    handledDelta = 0;
  }

  if (currentPosition === finalBoundary && axisDelta < 0) {
    handledDelta = 0;
  }

  const position = currentPosition + props.centerSlidePercentage / (state.itemSize / handledDelta);
  const hasMoved = Math.abs(axisDelta) > props.swipeScrollTolerance;

  const returnStyles: { itemListStyle?: React.CSSProperties } = {};

  if (!props.preventMovementUntilSwipeScrollTolerance || hasMoved || state.swipeMovementStarted) {
    if (!state.swipeMovementStarted) {
      setState({
        swipeMovementStarted: true,
      });
    }

    returnStyles.itemListStyle = getTranslateStyle(position);
  }

  if (hasMoved && !state.cancelClick) {
    setState({
      cancelClick: true,
    });
  }

  return returnStyles;
};

const startAlignedStopSwipingHandler: StopSwipingHandler = (props, state) => {
  const currentPosition = getStartAlignedPosition(state.selectedItem, props);

  return {
    itemListStyle: getTranslateStyle(currentPosition),
  };
};

const Carousel: React.FC<CarouselProps> = ({
  children,
  customClasses,
  selectedItem,
  onChange,
  centerSlidePercentage = 80,
  slideAlignment = 'center',
}) => {
  const classes = useStyles({ classes: customClasses });
  const isStartAligned = slideAlignment === 'start';

  return (
    <Box className={classes.root}>
      <ResponsiveCarousel
        showArrows={false}
        showStatus={false}
        showIndicators={false}
        showThumbs={false}
        swipeable
        emulateTouch
        infiniteLoop={false}
        centerMode
        centerSlidePercentage={centerSlidePercentage}
        selectedItem={selectedItem}
        onChange={onChange}
        animationHandler={isStartAligned ? startAlignedAnimationHandler : 'slide'}
        swipeAnimationHandler={isStartAligned ? startAlignedSwipeAnimationHandler : undefined}
        stopSwipingHandler={isStartAligned ? startAlignedStopSwipingHandler : undefined}
      >
        {children.map((child, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <Box key={index} className={classes.item}>
            {child}
          </Box>
        ))}
      </ResponsiveCarousel>
    </Box>
  );
};

export default Carousel;
