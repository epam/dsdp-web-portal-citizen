import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '#shared/utils/testUtils';
import Skeleton from '../Skeleton';

describe('Skeleton', () => {
  it('is hidden from assistive technologies', () => {
    const { container } = render(<Skeleton />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('applies the given size', () => {
    const { container } = render(<Skeleton width={120} height={24} />);
    expect(container.firstChild).toHaveStyle({ width: '120px', height: '24px' });
  });

  it('leaves the size to the stylesheet when none is given', () => {
    const { container } = render(<Skeleton />);
    expect((container.firstChild as HTMLElement).style.width).toBe('');
  });
});
