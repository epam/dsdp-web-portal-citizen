import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import BusinessStructuresSection from '../BusinessStructuresSection';

vi.mock('components/Markdown', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children }: { children: string }) => (
      ReactModule.createElement('div', { 'data-xpath': 'markdown' }, children)
    ),
  };
});

const section = {
  id: 1,
  title: 'Business Structures',
  items: [
    { id: 10, title: 'LLC', content: 'LLC description' },
    { id: 20, title: 'Corporation', content: 'Corporation description' },
  ],
};

describe('BusinessStructuresSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders section title', () => {
    render(<BusinessStructuresSection section={section} />);
    expect(screen.getByText('Business Structures')).toBeInTheDocument();
  });

  it('renders all accordion item titles', () => {
    render(<BusinessStructuresSection section={section} />);
    expect(screen.getByText('LLC')).toBeInTheDocument();
    expect(screen.getByText('Corporation')).toBeInTheDocument();
  });

  it('first item is expanded by default showing its content', () => {
    render(<BusinessStructuresSection section={section} />);
    expect(screen.getByText('LLC description')).toBeInTheDocument();
  });

  it('second item is collapsed by default', () => {
    render(<BusinessStructuresSection section={section} />);
    expect(screen.queryByText('Corporation description')).not.toBeInTheDocument();
  });

  it('collapses expanded item on click', () => {
    render(<BusinessStructuresSection section={section} />);
    fireEvent.click(screen.getByText('LLC'));
    const llcSummary = screen.getByText('LLC').closest('[aria-expanded]');
    expect(llcSummary).toHaveAttribute('aria-expanded', 'false');
  });

  it('expands collapsed item on click', () => {
    render(<BusinessStructuresSection section={section} />);
    fireEvent.click(screen.getByText('Corporation'));
    expect(screen.getByText('Corporation description')).toBeInTheDocument();
  });

  it('only one item is expanded at a time', () => {
    render(<BusinessStructuresSection section={section} />);
    fireEvent.click(screen.getByText('Corporation'));
    const llcSummary = screen.getByText('LLC').closest('[aria-expanded]');
    const corpSummary = screen.getByText('Corporation').closest('[aria-expanded]');
    expect(corpSummary).toHaveAttribute('aria-expanded', 'true');
    expect(llcSummary).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders nothing when items is empty', () => {
    render(<BusinessStructuresSection section={{ ...section, items: [] }} />);
    expect(screen.queryByText('LLC')).not.toBeInTheDocument();
    expect(screen.queryByText('Corporation')).not.toBeInTheDocument();
  });
});
