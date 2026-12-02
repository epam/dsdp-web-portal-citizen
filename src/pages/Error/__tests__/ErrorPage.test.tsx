import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import ErrorPage from '../ErrorPage';

vi.mock('components/Footer/Footer', () => ({
  default: () => <div data-xpath="footer" />,
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ error }: any) => <div data-xpath="standard-layout">{error.message || 'Error'}</div>,
}));

describe('ErrorPage', () => {
  it('renders correctly', () => {
    render(<ErrorPage />);
    expect(screen.getByTestId('standard-layout')).toBeInTheDocument();
  });
});
