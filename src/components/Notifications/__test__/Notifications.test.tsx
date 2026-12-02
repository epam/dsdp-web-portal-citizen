/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import {
  describe, it, expect, vi, beforeEach, Mock,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { dismissNotification } from 'reapop';
import { render, screen } from '#shared/utils/testUtils';
import Notifications from '../Notifications';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
  };
});

vi.mock('reapop', () => ({
  default: ({ notifications, components }: { notifications: any[]; components: Record<string, any> }) => (
    <div data-xpath="notifications-system">
      {notifications.map((n) => (
        <div key={n.id}>
          {components.Notification({ notification: n })}
        </div>
      ))}
    </div>
  ),
  dismissNotification: vi.fn((id) => ({ type: 'DISMISS', id })),
  POSITIONS: { bottomCenter: 'bottomCenter', topRight: 'topRight' },
}));

vi.mock('#web-components/components/FlashMessage', () => ({
  default: ({ title, message, onClose }: { title: string; message: string; onClose: () => void }) => (
    <div data-xpath="flash-message">
      <span>{title}</span>
      <span>{message}</span>
      <button type="button" onClick={onClose}>Close</button>
    </div>
  ),
  ViewType: { notification: 'notification' },
  theme: vi.fn(),
}));

vi.mock('#web-components/components/Modal', () => ({
  default: ({ children, isOpen, title }: { children: React.ReactNode; isOpen: boolean; title: string }) => (isOpen ? (
    <div data-xpath="modal">
      <h2>{title}</h2>
      {children}
    </div>
  ) : null),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
}));

global.REGISTRY_ENVIRONMENT_VARIABLES = {
  supportEmail: 'support@test.com',
} as { supportEmail: string };

describe('Notifications', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as Mock).mockReturnValue(dispatchMock);
  });

  it('renders notifications correctly', () => {
    const mockNotifications = [
      {
        id: '1', title: 'Error 1', message: 'Message 1', status: 'error',
      },
    ];
    (useSelector as Mock).mockReturnValue(mockNotifications);

    render(<Notifications />);

    expect(screen.getByTestId('notifications-system')).toBeInTheDocument();
    expect(screen.getByText('Error 1')).toBeInTheDocument();
    expect(screen.getByText('Message 1')).toBeInTheDocument();
  });

  it('dispatches dismissNotification when close is clicked', () => {
    const mockNotifications = [
      {
        id: '1', title: 'Error 1', message: 'Message 1', status: 'error',
      },
    ];
    (useSelector as Mock).mockReturnValue(mockNotifications);

    render(<Notifications />);

    const closeButton = screen.getByText('Close');

    closeButton.click();
    expect(dismissNotification).toHaveBeenCalledWith('1');
    expect(dispatchMock).toHaveBeenCalled();
  });
});
