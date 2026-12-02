import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import LinkBack from '../LinkBack';

vi.mock('#web-components/components/Link', () => ({
  default: ({ children, to }: any) => <a href={to} data-xpath="link-back">{children}</a>,
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <span>{children}</span>,
}));

vi.mock('#web-components/assets/icons/arrowLeft.svg?react', () => ({
  default: () => <svg data-xpath="arrow-icon" />,
}));

describe('LinkBack', () => {
  it('renders correctly with title and to', () => {
    render(<LinkBack to="/home" title="Back to Home" />);

    const link = screen.getByTestId('link-back');
    expect(link).toHaveAttribute('href', '/home');
    expect(screen.getByText('Back to Home')).toBeInTheDocument();
    expect(screen.getByTestId('arrow-icon')).toBeInTheDocument();
  });
});
