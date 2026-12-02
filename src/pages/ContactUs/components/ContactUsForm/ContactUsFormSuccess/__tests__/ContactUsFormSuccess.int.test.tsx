import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ContactUsFormSuccess from '../ContactUsFormSuccess';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => (opts ? `${key}:${JSON.stringify(opts)}` : key) }),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children, component: Tag = 'span' }: any) => <Tag>{children}</Tag>,
}));

vi.mock('#web-components/components/Button', () => ({
  default: ({ children, onClick }: any) => (
    <button type="button" onClick={onClick}>{children}</button>
  ),
  ButtonVariants: { secondary: 'secondary' },
}));

vi.mock('../../../../../assets/checkmarkArt.png', () => ({ default: 'checkmark.png' }));

describe('ContactUsFormSuccess', () => {
  const handleBackLinkClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render accepted title', () => {
    render(<ContactUsFormSuccess requestId="req-1" handleBackLinkClick={handleBackLinkClick} />);
    expect(screen.getByText('contactUs.successModal.acceptedTitle')).toBeTruthy();
  });

  it('should render accepted description', () => {
    render(<ContactUsFormSuccess requestId="req-1" handleBackLinkClick={handleBackLinkClick} />);
    expect(screen.getByText('contactUs.successModal.acceptedDescription')).toBeTruthy();
  });

  it('should render requestId in acceptance message', () => {
    render(<ContactUsFormSuccess requestId="req-42" handleBackLinkClick={handleBackLinkClick} />);
    expect(screen.getByText(/req-42/)).toBeTruthy();
  });

  it('should render empty requestId when requestId is null', () => {
    render(<ContactUsFormSuccess requestId={null} handleBackLinkClick={handleBackLinkClick} />);
    expect(screen.getByText(/acceptedRequestId/)).toBeTruthy();
  });

  it('should render return button', () => {
    render(<ContactUsFormSuccess requestId="req-1" handleBackLinkClick={handleBackLinkClick} />);
    expect(screen.getByRole('button')).toBeTruthy();
    expect(screen.getByText('contactUs.successModal.return')).toBeTruthy();
  });

  it('should call handleBackLinkClick when return button is clicked', () => {
    render(<ContactUsFormSuccess requestId="req-1" handleBackLinkClick={handleBackLinkClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(handleBackLinkClick).toHaveBeenCalledTimes(1);
  });
});