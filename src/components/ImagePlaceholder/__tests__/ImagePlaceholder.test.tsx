import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '#shared/utils/testUtils';
import ImagePlaceholder from '../ImagePlaceholder';

describe('ImagePlaceholder', () => {
  it('renders a decorative icon hidden from assistive technologies', () => {
    const { container } = render(<ImagePlaceholder />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('applies a custom class name', () => {
    const { container } = render(<ImagePlaceholder className="custom" />);
    expect(container.querySelector('.custom')).toBeInTheDocument();
  });
});
