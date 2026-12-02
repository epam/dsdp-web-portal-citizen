import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import ContentSection from '../ContentSection';

vi.mock('components/Markdown', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children }: { children: string }) => (
      ReactModule.createElement('div', { 'data-xpath': 'markdown' }, children)
    ),
  };
});

describe('ContentSection', () => {
  const section = { title: 'Section Title', description: 'Section **content**' };

  it('renders the section title', () => {
    render(<ContentSection section={section} />);
    expect(screen.getByText('Section Title')).toBeInTheDocument();
  });

  it('renders Markdown with description content', () => {
    render(<ContentSection section={section} />);
    expect(screen.getByTestId('markdown')).toHaveTextContent('Section **content**');
  });

  it('applies extra className when provided', () => {
    const { container } = render(<ContentSection section={section} className="extra-class" />);
    expect(container.firstChild).toHaveClass('extra-class');
  });
});
