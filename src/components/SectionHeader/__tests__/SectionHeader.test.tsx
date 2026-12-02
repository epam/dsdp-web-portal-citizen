import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import SectionHeader from '../SectionHeader';

vi.mock('#web-components/components/Tag', () => ({
  default: ({ children }: any) => <div data-xpath="tag">{children}</div>,
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <div data-xpath="typography">{children}</div>,
}));

describe('SectionHeader', () => {
  it('renders title correctly', () => {
    render(<SectionHeader title="Section Title" />);
    expect(screen.getByText('Section Title')).toBeInTheDocument();
  });

  it('renders category if provided', () => {
    render(<SectionHeader title="Title" category="Category Name" />);
    expect(screen.getByText('Category Name')).toBeInTheDocument();
  });

  it('renders description if provided', () => {
    render(<SectionHeader title="Title" description="Description text" />);
    expect(screen.getByText('Description text')).toBeInTheDocument();
  });

  it('formats new lines in content', () => {
    const { container } = render(<SectionHeader title="Line 1\nLine 2" />);
    expect(container.innerHTML).toContain('Line 1<br>Line 2');
  });
});
