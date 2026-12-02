import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { of } from 'rxjs';
import { ajax } from 'rxjs/ajax';
import { getNotificationList, acknowledgeNotification } from '../notifications';

vi.mock('rxjs/ajax', () => ({
  ajax: vi.fn(),
}));

describe('notifications api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (ajax as any).mockReturnValue(of({ response: {} }));
  });

  it('getNotificationList calls inbox url with query params', () => {
    getNotificationList({ offset: 0, limit: 10 }).subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/inbox?'),
      method: 'GET',
    }));
  });

  it('acknowledgeNotification calls correct ack url', () => {
    acknowledgeNotification('notif-123').subscribe();
    expect(ajax).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('/inbox/notif-123/ack'),
      method: 'POST',
    }));
  });
});
