import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import AppStoreIcon from '../AppStoreIcon';
import GooglePlayIcon from '../GooglePlayIcon';
import SocialIcons from '../SocialIcons';

const mockLinks = [
  {
    id: 1,
    label: 'Facebook',
    link: 'https://facebook.com',
    icon: { url: 'https://example.com/fb.svg', alt: 'Facebook' },
  },
  {
    id: 2,
    label: 'LinkedIn',
    link: 'https://linkedin.com',
    icon: null,
  },
];

describe('Footer sub-components', () => {
  it('renders AppStoreIcon', () => {
    const { container } = render(<AppStoreIcon />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders GooglePlayIcon', () => {
    const { container } = render(<GooglePlayIcon />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders only social links that have a url and an icon', () => {
    render(<SocialIcons links={mockLinks} />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
