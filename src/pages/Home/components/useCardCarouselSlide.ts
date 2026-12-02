import { useEffect, useState } from 'react';
import { useTheme } from '@material-ui/core';
import { CAROUSEL_ITEM_PADDING_FACTOR } from 'components/Carousel/Carousel.styles';

/**
 * Sizes carousel slides to a fixed-width card instead of the Carousel's default 80% of its width,
 * which leaves big gaps around narrow cards. Attach `ref` to the element wrapping the Carousel.
 */
export default function useCardCarouselSlide(cardWidth: number) {
  const theme = useTheme();
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (!element) return undefined;
    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => setContainerWidth(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  const slideWidth = cardWidth + 2 * theme.spacing(CAROUSEL_ITEM_PADDING_FACTOR);
  const centerSlidePercentage = containerWidth
    ? Math.min(100, (slideWidth / containerWidth) * 100)
    : undefined;

  return { ref: setElement, centerSlidePercentage, containerWidth };
}
