import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { CmsSocialLink } from 'api/cms';
import SocialIcons from '../SocialIcons';

const mockLinks: CmsSocialLink[] = [
  {
    id: 1,
    label: 'Facebook',
    link: 'https://www.facebook.com/example',
    icon: { url: 'https://example.com/fb.svg', alt: 'Facebook' },
  },
  {
    id: 2,
    label: 'LinkedIn',
    link: 'https://www.linkedin.com/company/example',
    icon: { url: 'https://example.com/li.svg', alt: 'LinkedIn' },
  },
  {
    id: 3,
    label: 'X',
    link: 'https://twitter.com/idda_azerbaijan',
    icon: null,
  },
];

describe('SocialIcons', () => {
  it('renders social links that have both a url and an icon', () => {
    render(<SocialIcons links={mockLinks} />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);

    const hrefs = links.map((l: HTMLElement) => l.getAttribute('href'));
    expect(hrefs).toContain('https://www.facebook.com/example');
    expect(hrefs).toContain('https://www.linkedin.com/company/example');
  });

  it('skips social links without a url so no dead icons are shown', () => {
    const withoutUrl = [{
      id: 9,
      label: 'YouTube',
      link: null,
      icon: { url: 'https://example.com/yt.svg', alt: 'YouTube' },
    }] as unknown as CmsSocialLink[];
    render(<SocialIcons links={withoutUrl} />);

    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('renders icon images when icon url is provided', () => {
    render(<SocialIcons links={mockLinks} />);

    expect(screen.getByAltText('Facebook')).toBeInTheDocument();
    expect(screen.getByAltText('LinkedIn')).toBeInTheDocument();
  });

  it('renders empty container when no links provided', () => {
    render(<SocialIcons links={[]} />);

    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('falls back to label as alt text when icon.alt is null', () => {
    const linksWithNullAlt: CmsSocialLink[] = [
      {
        id: 1,
        label: 'Facebook',
        link: 'https://www.facebook.com/example',
        icon: { url: 'https://example.com/fb.svg', alt: null },
      },
    ];
    render(<SocialIcons links={linksWithNullAlt} />);

    expect(screen.getByAltText('Facebook')).toBeInTheDocument();
  });
});
