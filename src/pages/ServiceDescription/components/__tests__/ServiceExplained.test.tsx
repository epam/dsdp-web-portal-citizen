import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import ServiceExplained from '../ServiceExplained/ServiceExplained';

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

describe('ServiceExplained', () => {
  it('renders title and description correctly', () => {
    const mockData = {
      id: 1,
      title: 'Explanation Title',
      description: 'Explanation Description',
    };
    render(<ServiceExplained serviceExplanation={mockData} />);

    expect(screen.getByText('Explanation Title')).toBeInTheDocument();
    expect(screen.getByText('Explanation Description')).toBeInTheDocument();
  });
});
