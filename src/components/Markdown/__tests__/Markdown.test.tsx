import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import Markdown from '../Markdown';

vi.mock('../Markdown.styles', () => ({ default: () => ({}) }));

const fullDocument = `
# Heading 1

## Heading 2

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6

A paragraph with **bold text**.

- list item one
- list item two

> quoted text

| Col A | Col B |
| ----- | ----- |
| a1    | b1    |

![Sample image](/uploads/picture.png)
`;

describe('Markdown', () => {
  it('renders all supported markdown elements', () => {
    render(<Markdown>{fullDocument}</Markdown>);

    expect(screen.getByText('Heading 1')).toBeInTheDocument();
    expect(screen.getByText('Heading 2')).toBeInTheDocument();
    expect(screen.getByText('Heading 3')).toBeInTheDocument();
    expect(screen.getByText('Heading 4')).toBeInTheDocument();
    expect(screen.getByText('Heading 5')).toBeInTheDocument();
    expect(screen.getByText('Heading 6')).toBeInTheDocument();
    expect(screen.getByText('bold text')).toBeInTheDocument();
    expect(screen.getByText('list item one')).toBeInTheDocument();
    expect(screen.getByText('quoted text')).toBeInTheDocument();
    expect(screen.getByText('Col A')).toBeInTheDocument();
    expect(screen.getByText('b1')).toBeInTheDocument();
    expect(screen.getByAltText('Sample image')).toBeInTheDocument();
  });

  it('prefixes relative image urls with the public uploads path', () => {
    render(<Markdown>![pic](/uploads/picture.png)</Markdown>);
    const img = screen.getByAltText('pic');
    expect(img.getAttribute('src')).toContain('/uploads/picture.png');
  });

  it('renders image with empty alt fallback', () => {
    render(<Markdown>![](/uploads/picture.png)</Markdown>);
    expect(screen.getByAltText('')).toBeInTheDocument();
  });

  it.each(['h1', 'h2', 'h3'] as const)('marks %s as section heading when navigateBy matches', (level) => {
    const markdownByLevel = { h1: '# Title', h2: '## Title', h3: '### Title' };
    render(<Markdown navigateBy={level}>{markdownByLevel[level]}</Markdown>);
    expect(screen.getByTestId('section-heading')).toHaveTextContent('Title');
  });

  it('does not mark headings when navigateBy does not match', () => {
    render(<Markdown navigateBy="h2"># Title</Markdown>);
    expect(screen.queryByTestId('section-heading')).not.toBeInTheDocument();
  });

  describe('links', () => {
    const links = '[portal page](/services) and [other site](https://example.com)';

    it('opens only external links in a new tab by default', () => {
      render(<Markdown>{links}</Markdown>);
      expect(screen.getByRole('link', { name: 'portal page' })).not.toHaveAttribute('target');
      expect(screen.getByRole('link', { name: 'other site' })).toHaveAttribute('target', '_blank');
    });

    it('opens every link in a new tab with openLinksInNewTab', () => {
      render(<Markdown openLinksInNewTab>{links}</Markdown>);
      screen.getAllByRole('link').forEach((link) => {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      });
    });
  });

  describe('bold text', () => {
    it.each([
      [undefined, 'accentMedium'],
      ['textRegular', 'accentMedium'],
      ['textBig', 'accentBigMedium'],
      ['textSmall', 'accentSmall'],
      ['h1', 'accentRegular'],
    ] as const)('uses the matching accent variant for textVariant=%s', (textVariant, accentVariant) => {
      render(<Markdown textVariant={textVariant}>some **bold** text</Markdown>);

      expect(screen.getByText('bold').className).toContain(`Typography-${accentVariant}-`);
    });

    it('follows textColor instead of a fixed color', () => {
      render(<Markdown textColor="primary">some **bold** text</Markdown>);

      const bold = screen.getByText('bold');
      const paragraph = screen.getByText(/some/);
      expect(getComputedStyle(bold).color).toBe(getComputedStyle(paragraph).color);
      expect(getComputedStyle(bold).color).not.toBe('');
    });
  });

  describe('lists', () => {
    it('renders an ordered list as ol with one li per item', () => {
      const { container } = render(<Markdown>{'1. first\n2. second\n3. third'}</Markdown>);

      const list = container.querySelector('ol');
      expect(list).toBeInTheDocument();
      expect(container.querySelector('ul')).not.toBeInTheDocument();
      expect(list?.querySelectorAll(':scope > li')).toHaveLength(3);
      expect(screen.getByText('second')).toBeInTheDocument();
    });

    it('renders an unordered list as ul', () => {
      const { container } = render(<Markdown>{'- first\n- second'}</Markdown>);

      expect(container.querySelector('ul')).toBeInTheDocument();
      expect(container.querySelector('ol')).not.toBeInTheDocument();
    });

    it.each([
      ['ordered', '1. before [link](/guides) after'],
      ['unordered', '- before [link](/guides) after'],
    ])('keeps inline content of an item with a link in a single block in an %s list', (_, markdown) => {
      const { container } = render(<Markdown>{markdown}</Markdown>);

      const item = container.querySelector('li');
      expect(item?.children).toHaveLength(1);

      const content = item?.firstElementChild;
      expect(content).toHaveTextContent('before link after');
      expect(content?.querySelector('a')).toHaveAttribute('href', '/guides');
    });

    it('keeps formatted inline nodes inside the single item content block', () => {
      const { container } = render(<Markdown>1. some *italic*, `code` and ~~struck~~ text</Markdown>);

      const item = container.querySelector('ol > li');
      expect(item?.children).toHaveLength(1);

      const content = item?.firstElementChild;
      expect(content?.querySelector('em')).toHaveTextContent('italic');
      expect(content?.querySelector('code')).toHaveTextContent('code');
      expect(content?.querySelector('del')).toHaveTextContent('struck');
      expect(content).toHaveTextContent('some italic, code and struck text');
    });

    it('renders a nested list inside the content block of the parent item', () => {
      const { container } = render(
        <Markdown>{'1. parent\n   - child one\n   - child two\n2. sibling'}</Markdown>,
      );

      const parent = container.querySelector('ol > li');
      expect(parent?.children).toHaveLength(1);

      const nested = parent?.firstElementChild?.querySelector('ul');
      expect(nested).toBeInTheDocument();
      expect(nested?.querySelectorAll(':scope > li')).toHaveLength(2);
      expect(container.querySelectorAll('ol > li')).toHaveLength(2);
    });

    it('wraps the paragraph of a loose list item in the content block', () => {
      const { container } = render(<Markdown>{'1. first\n\n2. second'}</Markdown>);

      const items = container.querySelectorAll('ol > li');
      expect(items).toHaveLength(2);
      items.forEach((item) => {
        expect(item.children).toHaveLength(1);
        expect(item.firstElementChild?.querySelector('p')).toBeInTheDocument();
      });
    });
  });
});
