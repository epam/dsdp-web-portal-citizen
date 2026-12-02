import React from 'react';

import {
  vi, describe, it, expect,
} from 'vitest';

import { getCommonReduxMockState } from 'utils/testUtils';
import { acknowledgeNotificationRequest, getNotificationListRequest } from 'store/userNotifications';
import {
  portalRender,
  screen,
  act,
  fireEvent,
} from '#shared/utils/testUtils';

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, isLoading }: any) => (
    <div data-xpath="standard-layout">
      {isLoading && <div data-xpath="loading" />}
      {children}
    </div>
  ),
}));

// eslint-disable-next-line import/first
import NotificationListPage from '../NotificationListPage';

const mockState = getCommonReduxMockState({
  userNotifications: {
    list: [
      {
        id: '',
        isAcknowledged: false,
        subject: '',
        message: '',
        createdAt: '',
        type: 'text' as const,
        category: '',
        status: null,
        data: null,
      },
    ],
    paginationParams: {
      page: 0,
      rowsPerPage: 2,
    },
  },
});

describe('NotificationListPage', () => {
  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();
      portalRender(<NotificationListPage />, { preloadedState: mockState, dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: getNotificationListRequest.type,
      }));
    });
  });

  describe('openNotification', () => {
    it('should acknowledge notification on open if not acknowledged before', async () => {
      const dispatchMock = vi.fn();
      portalRender(<NotificationListPage />, { preloadedState: mockState, dispatchMock });

      const openButton = screen.getByText('notificationsList.notification.show');

      await act(async () => {
        fireEvent.click(openButton);
      });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: acknowledgeNotificationRequest.type,
      }));
    });
  });
});
