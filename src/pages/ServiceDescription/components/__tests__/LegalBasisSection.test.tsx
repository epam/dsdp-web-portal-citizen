import React from 'react';
import {
  vi, describe, test, expect,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import LegalBasisSection from '../LegalBasisSection/LegalBasisSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <span>{children}</span>,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: any) => <div data-xpath="key-provisions">{children}</div>,
}));

const legalBasis = {
  id: 1,
  title: 'Terms and Legal Basis',
  summary: 'This service is based on the Animal Welfare Act.',
  keyProvisions: '- Registration within 30 days',
};

describe('LegalBasisSection', () => {
  test('renders the title and summary', () => {
    render(<LegalBasisSection legalBasis={legalBasis} />);

    expect(screen.getByText('Terms and Legal Basis')).toBeTruthy();
    expect(screen.getByText('This service is based on the Animal Welfare Act.')).toBeTruthy();
  });

  test('hides key provisions until the toggle link is clicked', () => {
    render(<LegalBasisSection legalBasis={legalBasis} />);

    const toggle = screen.getByRole('button');
    expect(toggle).toHaveTextContent('servicePage.legalBasisToggleLabel');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('key-provisions')).toBeNull();

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('servicePage.keyProvisionsLabel')).toBeTruthy();
    expect(screen.getByTestId('key-provisions')).toHaveTextContent('Registration within 30 days');
  });

  test('does not render the toggle without key provisions', () => {
    render(<LegalBasisSection legalBasis={{ ...legalBasis, keyProvisions: null }} />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByText('servicePage.legalBasisToggleLabel')).toBeNull();
  });
});
