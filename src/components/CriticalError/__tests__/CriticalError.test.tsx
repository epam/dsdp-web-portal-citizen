import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import CriticalError from '../CriticalError';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('#web-components/components/Button', () => ({
  default: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
}));

vi.mock('#web-components/components/FlashMessage', () => ({
  default: ({ title, message }: any) => (
    <div>
      <h3>{title}</h3>
      <div>{message}</div>
    </div>
  ),
  ViewType: { plain: 'plain' },
}));

vi.mock('#web-components/components/Icons', () => ({
  AllertIcon: () => <div data-xpath="allert-icon" />,
}));

vi.mock('#web-components/components/Layouts/Error', () => ({
  SystemErrorDescription: ({ fields }: any) => (
    <div data-xpath="error-desc">
      {fields.map((f: any) => (
        <div key={f.name}>
          {f.name}
          :
          {' '}
          {f.value}
        </div>
      ))}
    </div>
  ),
  EmailSupportError: ({ mail }: any) => <div data-xpath="email-support">{mail.email}</div>,
}));

global.REGISTRY_ENVIRONMENT_VARIABLES = {
  supportEmail: 'support@test.com',
} as any;

describe('CriticalError', () => {
  const error = { traceId: '123-abc' } as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly with traceId', () => {
    render(<CriticalError error={error} />);

    expect(screen.getByTestId('allert-icon')).toBeInTheDocument();
    expect(screen.getByText('errorLayout.smthWentWrong')).toBeInTheDocument();
    expect(screen.getByText('errorLayout.traceId: 123-abc')).toBeInTheDocument();
    expect(screen.getByTestId('email-support')).toHaveTextContent('support@test.com');
  });

  it('calls reload when button is clicked', () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: reloadMock },
      configurable: true,
    });
    render(<CriticalError error={error} />);

    fireEvent.click(screen.getByText('errorLayout.reloadPage'));
    expect(reloadMock).toHaveBeenCalled();
  });
});
