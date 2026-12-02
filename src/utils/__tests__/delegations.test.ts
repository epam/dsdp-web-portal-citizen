import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { formatLocalizedTime } from '#web-components/utils';
import { getPermissionPeriodText } from '../delegations';

vi.mock('#web-components/utils', () => ({
  formatLocalizedTime: vi.fn((date: Date) => {
    const d = String(date.getUTCDate()).padStart(2, '0');
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const y = date.getUTCFullYear();
    return `${d}.${m}.${y}`;
  }),
}));

vi.mock('constants/delegations', () => ({
  DELEGATION_DATE_FORMAT: 'DD.MM.YYYY',
}));

const t = (key: string, values?: Record<string, unknown>) => (values ? `${key}:${Object.values(values).join(',')}` : key);

const language = 'en';

describe('getPermissionPeriodText', () => {
  describe('standard cases', () => {
    it('returns dateRangeFromTo key with both dates formatted', () => {
      const result = getPermissionPeriodText(t, language, '2026-01-01T00:00:00Z', '2026-12-31T00:00:00Z');
      expect(result).toContain('delegations.setAccess.serviceControlPanel.dateRangeFromTo');
      expect(result).toContain('01.01.2026');
      expect(result).toContain('31.12.2026');
    });

    it('returns fromDateUntilRevoked key when only startDate is provided', () => {
      const result = getPermissionPeriodText(t, language, '2026-03-15T00:00:00Z', null);
      expect(result).toContain('delegations.setAccess.serviceControlPanel.fromDateUntilRevoked');
      expect(result).toContain('15.03.2026');
    });

    it('returns tillDate key when only endDate is provided', () => {
      const result = getPermissionPeriodText(t, language, null, '2026-06-30T00:00:00Z');
      expect(result).toContain('delegations.setAccess.serviceControlPanel.tillDate');
      expect(result).toContain('30.06.2026');
    });

    it('returns untilRevoked key when both dates are null', () => {
      const result = getPermissionPeriodText(t, language, null, null);
      expect(result).toBe('delegations.setAccess.serviceControlPanel.untilRevoked');
    });
  });

  describe('end-of-day UTC timestamp handling', () => {
    it('passes UTC midnight Date to formatter for end-of-day endDate', () => {
      const mockFn = vi.mocked(formatLocalizedTime);
      mockFn.mockClear();
      getPermissionPeriodText(t, language, null, '2026-09-28T23:59:59.000Z');
      const dateArg = mockFn.mock.calls[0][0] as Date;
      expect(dateArg.getUTCDate()).toBe(28);
      expect(dateArg.getUTCMonth()).toBe(8);
      expect(dateArg.getUTCFullYear()).toBe(2026);
      expect(dateArg.getUTCHours()).toBe(23);
    });

    it('displays end-of-day endDate as the UTC date, not the next day', () => {
      const result = getPermissionPeriodText(t, language, null, '2026-09-28T23:59:59.000Z');
      expect(result).toContain('28.09.2026');
    });

    it('passes UTC midnight Date to formatter for startDate with time component', () => {
      const mockFn = vi.mocked(formatLocalizedTime);
      mockFn.mockClear();
      getPermissionPeriodText(t, language, '2026-05-10T00:00:00.000Z', null);
      const dateArg = mockFn.mock.calls[0][0] as Date;
      expect(dateArg.getUTCDate()).toBe(10);
      expect(dateArg.getUTCMonth()).toBe(4);
      expect(dateArg.getUTCFullYear()).toBe(2026);
      expect(dateArg.getUTCHours()).toBe(0);
    });
  });

  describe('isStartToday behaviour', () => {
    const FAKE_TODAY = '2026-09-21T10:00:00.000Z';

    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(FAKE_TODAY));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns untilRevoked when startDate is today and endDate is null', () => {
      const result = getPermissionPeriodText(t, language, '2026-09-21T00:00:00.000Z', null);
      expect(result).toBe('delegations.setAccess.serviceControlPanel.untilRevoked');
    });

    it('returns tillDate when startDate is today and endDate is set', () => {
      const result = getPermissionPeriodText(t, language, '2026-09-21T00:00:00.000Z', '2026-09-30T23:59:59.000Z');
      expect(result).toContain('delegations.setAccess.serviceControlPanel.tillDate');
      expect(result).toContain('30.09.2026');
    });

    it('returns fromDateUntilRevoked for a future startDate with no endDate', () => {
      const result = getPermissionPeriodText(t, language, '2026-09-25T00:00:00.000Z', null);
      expect(result).toContain('delegations.setAccess.serviceControlPanel.fromDateUntilRevoked');
    });

    it('returns dateRangeFromTo for a future startDate with endDate', () => {
      const result = getPermissionPeriodText(t, language, '2026-09-25T00:00:00.000Z', '2026-09-30T23:59:59.000Z');
      expect(result).toContain('delegations.setAccess.serviceControlPanel.dateRangeFromTo');
    });

    it('returns fromDateUntilRevoked for a past startDate with no endDate', () => {
      const result = getPermissionPeriodText(t, language, '2026-09-10T00:00:00.000Z', null);
      expect(result).toContain('delegations.setAccess.serviceControlPanel.fromDateUntilRevoked');
    });
  });
});
