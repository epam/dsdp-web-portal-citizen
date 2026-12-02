import React from 'react';
import {
  vi, describe, test, expect,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import RequirementsSection from '../RequirementsSection/RequirementsSection';

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children, variant }: any) => <span data-variant={variant}>{children}</span>,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: any) => <div data-xpath="group-content">{children}</div>,
}));

vi.mock('@phosphor-icons/react', () => ({
  CaretDownIcon: () => <svg />,
}));

const requirements = {
  id: 1,
  title: 'What You Need to Prepare',
  groups: [
    { id: 1, title: 'Documents', content: '- Passport' },
    { id: 2, title: 'Fees', content: 'Free of charge' },
  ],
};

describe('RequirementsSection', () => {
  test('renders the title, every group title and its content', () => {
    render(<RequirementsSection requirements={requirements} />);

    expect(screen.getByText('What You Need to Prepare')).toBeTruthy();
    expect(screen.getByText('Documents')).toBeTruthy();
    expect(screen.getByText('Fees')).toBeTruthy();
    expect(screen.getAllByTestId('group-content')).toHaveLength(2);
  });

  test('starts with every group collapsed', () => {
    render(<RequirementsSection requirements={requirements} />);

    screen.getAllByRole('button').forEach((summary) => {
      expect(summary).toHaveAttribute('aria-expanded', 'false');
    });
    expect(screen.getByText('Documents')).toHaveAttribute('data-variant', 'accentBig');
  });

  test('opens a group on click and shows its title as h4, other groups stay closed', () => {
    render(<RequirementsSection requirements={requirements} />);

    fireEvent.click(screen.getByText('Documents'));

    expect(screen.getByText('Documents')).toHaveAttribute('data-variant', 'h4');
    expect(screen.getByText('Fees')).toHaveAttribute('data-variant', 'accentBig');

    fireEvent.click(screen.getByText('Documents'));

    expect(screen.getByText('Documents')).toHaveAttribute('data-variant', 'accentBig');
  });
});
