import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import NotFoundPage from '../NotFoundPage';

vi.mock('components/Footer/Footer', () => ({
  default: () => <div data-xpath="footer" />,
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ error }: any) => <div data-xpath="standard-layout">{error.message || 'Not Found'}</div>,
}));

describe('NotFoundPage', () => {
  it('renders correctly', () => {
    render(<NotFoundPage />);
    expect(screen.getByTestId('standard-layout')).toBeInTheDocument();
  });
});
