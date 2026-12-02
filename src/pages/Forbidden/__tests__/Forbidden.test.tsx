import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import Forbidden from '../Forbidden';

vi.mock('components/Layouts/Error', () => ({
  default: ({ error }: any) => <div data-xpath="error-layout">{error.message || 'Forbidden'}</div>,
}));

describe('Forbidden', () => {
  it('renders correctly', () => {
    render(<Forbidden />);
    expect(screen.getByTestId('error-layout')).toBeInTheDocument();
  });
});
