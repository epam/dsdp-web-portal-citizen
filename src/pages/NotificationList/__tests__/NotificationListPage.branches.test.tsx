import React from 'react';

import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';

import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { useSelector, useDispatch } from 'react-redux';
import { getNotificationListRequest } from 'store/userNotifications';
import { ERROR_TYPE } from '#shared/types/common';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children }: any) => <div data-xpath="standard-layout">{children}</div>,
}));

vi.mock('../components/NotificationsEmptyPlaceholder', () => ({
  default: () => <div data-xpath="empty-placeholder" />,
}));

vi.mock('components/CriticalError', () => ({
  default: () => <div data-xpath="critical-error" />,
}));

vi.mock('#web-components/components/NotificationItem/NotificationItem', () => ({
  default: ({ notification, onOpen }: any) => (
    <div
      data-xpath="notification-item"
      role="button"
      tabIndex={0}
      onKeyDown={() => {}}
      onClick={() => onOpen(notification)}
    >
      {notification.subject}
    </div>
  ),
}));

vi.mock('#web-components/components/Table/components/TablePaginationActions', () => ({
  default: (props: any) => (
    <button
      type="button"
      data-xpath="tablePrevPage"
      onClick={() => props.onPageChange(null, props.page - 1)}
    >
      prev
    </button>
  ),
}));

// eslint-disable-next-line import/first
import NotificationListPage from '../NotificationListPage';

const mockDispatch = vi.fn();
const mockNotification = {
  id: 'n1',
  isAcknowledged: false,
  subject: 'Test notification',
  message: 'test message',
  createdAt: '',
  type: 'text' as const,
  category: 'Service',
  status: null,
  data: null,
};

const setupSelectors = ({
  isLoading = false,
  error = undefined,
  notifications = [] as any[],
  paginationParams = { page: 0, rowsPerPage: 10 },
} = {}) => {
  vi.mocked(useSelector)
    .mockReturnValueOnce(isLoading)
    .mockReturnValueOnce(error)
    .mockReturnValueOnce(notifications)
    .mockReturnValueOnce(paginationParams);
};

describe('NotificationListPage branches', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useDispatch).mockReturnValue(mockDispatch as any);
  });

  it('dispatches initial data request on mount', () => {
    setupSelectors({ notifications: [mockNotification] });
    render(<NotificationListPage />);
    expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: getNotificationListRequest.type,
    }));
  });

  it('renders empty placeholder when notifications list is empty', () => {
    setupSelectors({ notifications: [], isLoading: false });
    render(<NotificationListPage />);
    expect(screen.getByTestId('empty-placeholder')).toBeInTheDocument();
  });

  it('renders CriticalError when error type is COMPONENT', () => {
    setupSelectors({
      error: { type: ERROR_TYPE.COMPONENT, message: 'error' },
      notifications: [],
    });
    render(<NotificationListPage />);
    expect(screen.getByTestId('critical-error')).toBeInTheDocument();
  });

  it('renders notification list when there are notifications', () => {
    setupSelectors({ notifications: [mockNotification] });
    render(<NotificationListPage />);
    expect(screen.getByTestId('notification-item')).toBeInTheDocument();
  });

  it('renders pagination when page > 0', () => {
    setupSelectors({
      notifications: [mockNotification],
      paginationParams: { page: 1, rowsPerPage: 10 },
    });
    render(<NotificationListPage />);
    expect(screen.getByTestId('tablePrevPage')).toBeInTheDocument();
  });

  it('dispatches page change on pagination click', () => {
    setupSelectors({
      notifications: [mockNotification],
      paginationParams: { page: 1, rowsPerPage: 10 },
    });
    render(<NotificationListPage />);

    fireEvent.click(screen.getByTestId('tablePrevPage'));

    expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: getNotificationListRequest.type,
    }));
  });
});
