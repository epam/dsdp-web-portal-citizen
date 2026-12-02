import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import Carousel from '../Carousel';

vi.mock('react-responsive-carousel', () => ({
  Carousel: (props: any) => {
    (global as any).__carouselProps = props;
    return (
      <div
        data-xpath="responsive-carousel"
        data-animation-handler={typeof props.animationHandler === 'function' ? 'function' : props.animationHandler}
        data-swipe-handler={typeof props.swipeAnimationHandler === 'function' ? 'function' : 'default'}
        data-stop-handler={typeof props.stopSwipingHandler === 'function' ? 'function' : 'default'}
        data-selected-item={String(props.selectedItem ?? '')}
        data-center-slide-percentage={String(props.centerSlidePercentage ?? '')}
        data-center-mode={String(Boolean(props.centerMode))}
      >
        {props.children}
      </div>
    );
  },
}));

describe('Carousel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly', () => {
    const children = [
      <div key="1">Child 1</div>,
      <div key="2">Child 2</div>,
    ];
    render(<Carousel>{children}</Carousel>);

    expect(screen.getByTestId('responsive-carousel')).toBeInTheDocument();
    expect(screen.getByText('Child 1')).toBeInTheDocument();
    expect(screen.getByText('Child 2')).toBeInTheDocument();
  });

  it('uses the default slide animation handler when slideAlignment is "center"', () => {
    render(
      <Carousel slideAlignment="center">
        {[<div key="1">Child 1</div>]}
      </Carousel>,
    );

    const carousel = screen.getByTestId('responsive-carousel');
    expect(carousel.getAttribute('data-animation-handler')).toBe('slide');
    expect(carousel.getAttribute('data-swipe-handler')).toBe('default');
    expect(carousel.getAttribute('data-stop-handler')).toBe('default');
  });

  it('passes custom animation handlers when slideAlignment is "start"', () => {
    render(
      <Carousel slideAlignment="start">
        {[<div key="1">Child 1</div>]}
      </Carousel>,
    );

    const carousel = screen.getByTestId('responsive-carousel');
    expect(carousel.getAttribute('data-animation-handler')).toBe('function');
    expect(carousel.getAttribute('data-swipe-handler')).toBe('function');
    expect(carousel.getAttribute('data-stop-handler')).toBe('function');
  });

  it('forwards selectedItem and centerSlidePercentage to the underlying carousel', () => {
    render(
      <Carousel selectedItem={2} centerSlidePercentage={42}>
        {[<div key="1">Child 1</div>]}
      </Carousel>,
    );

    const carousel = screen.getByTestId('responsive-carousel');
    expect(carousel.getAttribute('data-selected-item')).toBe('2');
    expect(carousel.getAttribute('data-center-slide-percentage')).toBe('42');
    expect(carousel.getAttribute('data-center-mode')).toBe('true');
  });

  describe('start-aligned handlers', () => {
    // five 30%-wide slides: scrollable range is 5 * 30 - 100 = 50%
    const items = Array.from({ length: 5 }, (_, i) => <div key={i}>{`Child ${i}`}</div>);

    const renderStartAligned = () => {
      render(
        <Carousel slideAlignment="start" centerSlidePercentage={30}>
          {items}
        </Carousel>,
      );
      return (global as any).__carouselProps;
    };

    const handlerProps = {
      centerSlidePercentage: 30,
      transitionTime: 350,
      swipeScrollTolerance: 5,
      preventMovementUntilSwipeScrollTolerance: false,
      children: items,
    };

    it('animation handler translates to the centered position with transition duration', () => {
      const { animationHandler } = renderStartAligned();
      const { itemListStyle } = animationHandler(handlerProps, { selectedItem: 0, swiping: false });

      expect(itemListStyle.transform).toBe('translate3d(0%, 0, 0)');
      expect(itemListStyle.transitionDuration).toBe('350ms');
    });

    it('animation handler clamps position to the last fully visible slide', () => {
      const { animationHandler } = renderStartAligned();
      const { itemListStyle } = animationHandler(handlerProps, { selectedItem: 4, swiping: false });

      // -4 * 30 = -120 is clamped to the -50% scroll boundary
      expect(itemListStyle.transform).toBe('translate3d(-50%, 0, 0)');
    });

    it('animation handler omits transition duration while swiping', () => {
      const { animationHandler } = renderStartAligned();
      const { itemListStyle } = animationHandler(handlerProps, { selectedItem: 1, swiping: true });

      expect(itemListStyle.transform).toBe('translate3d(-30%, 0, 0)');
      expect(itemListStyle.transitionDuration).toBeUndefined();
    });

    it('swipe handler ignores right swipe at the start boundary', () => {
      const { swipeAnimationHandler } = renderStartAligned();
      const setState = vi.fn();
      const state = {
        selectedItem: 0, itemSize: 300, swiping: true, swipeMovementStarted: false, cancelClick: false,
      };

      const { itemListStyle } = swipeAnimationHandler({ x: 50 }, handlerProps, state, setState);

      // handledDelta is zeroed: position stays at the boundary
      expect(itemListStyle.transform).toBe('translate3d(0%, 0, 0)');
      expect(setState).toHaveBeenCalledWith({ swipeMovementStarted: true });
      expect(setState).toHaveBeenCalledWith({ cancelClick: true });
    });

    it('swipe handler ignores left swipe at the end boundary', () => {
      const { swipeAnimationHandler } = renderStartAligned();
      const setState = vi.fn();
      const state = {
        selectedItem: 4, itemSize: 300, swiping: true, swipeMovementStarted: true, cancelClick: true,
      };

      const { itemListStyle } = swipeAnimationHandler({ x: -50 }, handlerProps, state, setState);

      expect(itemListStyle.transform).toBe('translate3d(-50%, 0, 0)');
      // movement already started and click already cancelled: no state updates
      expect(setState).not.toHaveBeenCalled();
    });

    it('swipe handler translates proportionally to the swipe delta mid-list', () => {
      const { swipeAnimationHandler } = renderStartAligned();
      const setState = vi.fn();
      const state = {
        selectedItem: 1, itemSize: 300, swiping: true, swipeMovementStarted: true, cancelClick: true,
      };

      const { itemListStyle } = swipeAnimationHandler({ x: 30 }, handlerProps, state, setState);

      // -30% + 30 / (300 / 30) = -27%
      expect(itemListStyle.transform).toBe('translate3d(-27%, 0, 0)');
    });

    it('swipe handler suppresses movement below the scroll tolerance when prevention is on', () => {
      const { swipeAnimationHandler } = renderStartAligned();
      const setState = vi.fn();
      const props = { ...handlerProps, preventMovementUntilSwipeScrollTolerance: true };
      const state = {
        selectedItem: 1, itemSize: 300, swiping: true, swipeMovementStarted: false, cancelClick: false,
      };

      const result = swipeAnimationHandler({ x: 2 }, props, state, setState);

      expect(result.itemListStyle).toBeUndefined();
      expect(setState).not.toHaveBeenCalled();
    });

    it('stop swiping handler snaps back to the selected item position', () => {
      const { stopSwipingHandler } = renderStartAligned();
      const { itemListStyle } = stopSwipingHandler(handlerProps, { selectedItem: 2 });

      expect(itemListStyle.transform).toBe('translate3d(-50%, 0, 0)');
    });
  });
});
