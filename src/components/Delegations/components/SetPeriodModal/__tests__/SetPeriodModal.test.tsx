import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { portalRender, screen, fireEvent } from '#shared/utils/testUtils';

// import after mocks
import SetPeriodModal from '../SetPeriodModal';

const capturedPickers = vi.hoisted(() => ({
  start: {} as { value?: string | null; checkDateDisabled?: (date?: string) => boolean },
  end: {} as { value?: string | null; checkDateDisabled?: (date?: string) => boolean },
}));

vi.mock('#web-components/components/Modal', () => ({
  default: ({
    isOpen, onOpenChange, onSubmit, children, submitText, cancelText, submitBtnDisabled,
  }: any) => {
    if (!isOpen) return null;
    return (
      <div data-xpath="modal">
        <div>{children}</div>
        <button type="button" data-xpath="submit-btn" onClick={onSubmit} disabled={submitBtnDisabled}>
          {submitText}
        </button>
        <button type="button" data-xpath="cancel-btn" onClick={() => onOpenChange(false)}>
          {cancelText}
        </button>
      </div>
    );
  },
}));

vi.mock('#web-components/index', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    ButtonVariants: { link: 'link' },
    DateTimePicker: ({ id, value, checkDateDisabled }: any) => {
      if (id?.includes('end-date')) {
        capturedPickers.end = { value, checkDateDisabled };
      } else {
        capturedPickers.start = { value, checkDateDisabled };
      }
      return ReactModule.createElement('div', {
        'data-xpath': id?.includes('end-date') ? 'end-date-picker' : 'start-date-picker',
        'data-value': String(value),
      });
    },
    Typography: ({ children }: any) => ReactModule.createElement('span', null, children),
  };
});

vi.mock('#web-components/components/Button', () => ({
  default: ({ children, onClick }: any) => (
    <button type="button" data-xpath="link-btn" onClick={onClick}>{children}</button>
  ),
}));

const FAKE_TODAY = '2026-09-21T10:00:00.000Z';

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onConfirm: vi.fn(),
  startDate: '2026-09-21T00:00:00.000Z',
  endDate: null as string | null,
  serviceName: 'Test Service',
};

describe('SetPeriodModal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(FAKE_TODAY));
    vi.clearAllMocks();
    capturedPickers.start = {};
    capturedPickers.end = {};
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('visibility', () => {
    it('renders nothing when isOpen is false', () => {
      portalRender(<SetPeriodModal {...defaultProps} isOpen={false} />);
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
    });

    it('renders modal when isOpen is true', () => {
      portalRender(<SetPeriodModal {...defaultProps} />);
      expect(screen.getByTestId('modal')).toBeInTheDocument();
    });

    it('renders the service name', () => {
      portalRender(<SetPeriodModal {...defaultProps} serviceName="My Service" />);
      expect(screen.getByText('My Service')).toBeInTheDocument();
    });
  });

  describe('checkEndDateDisabled', () => {
    it('disables dates before today', () => {
      portalRender(<SetPeriodModal {...defaultProps} startDate="2026-09-21T00:00:00.000Z" />);
      expect(capturedPickers.end.checkDateDisabled?.('2026-09-20')).toBe(false);
    });

    it('enables today when startDate is also today', () => {
      portalRender(<SetPeriodModal {...defaultProps} startDate="2026-09-21T00:00:00.000Z" />);
      expect(capturedPickers.end.checkDateDisabled?.('2026-09-21')).toBe(true);
    });

    it('disables future dates that are before startDate', () => {
      portalRender(<SetPeriodModal {...defaultProps} startDate="2026-09-25T00:00:00.000Z" />);
      expect(capturedPickers.end.checkDateDisabled?.('2026-09-22')).toBe(false);
    });

    it('enables dates on or after startDate', () => {
      portalRender(<SetPeriodModal {...defaultProps} startDate="2026-09-25T00:00:00.000Z" />);
      expect(capturedPickers.end.checkDateDisabled?.('2026-09-25')).toBe(true);
      expect(capturedPickers.end.checkDateDisabled?.('2026-09-30')).toBe(true);
    });

    it('disables when date is undefined', () => {
      portalRender(<SetPeriodModal {...defaultProps} />);
      expect(capturedPickers.end.checkDateDisabled?.(undefined)).toBe(true);
    });
  });

  describe('interactions', () => {
    it('calls onClose when cancel is clicked', () => {
      const onClose = vi.fn();
      portalRender(<SetPeriodModal {...defaultProps} onClose={onClose} />);
      fireEvent.click(screen.getByTestId('cancel-btn'));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('disables submit button when isLoading is true', () => {
      portalRender(<SetPeriodModal {...defaultProps} isLoading />);
      expect(screen.getByTestId('submit-btn')).toBeDisabled();
    });

    it('enables submit button when isLoading is false', () => {
      portalRender(<SetPeriodModal {...defaultProps} isLoading={false} />);
      expect(screen.getByTestId('submit-btn')).not.toBeDisabled();
    });

    it('shows "do not restrict" button when endDate is set', () => {
      portalRender(<SetPeriodModal {...defaultProps} endDate="2026-09-28T23:59:59.000Z" />);
      expect(
        screen.getByText('delegations.setAccess.setPeriodModal.doNotRestrict'),
      ).toBeInTheDocument();
    });

    it('hides "do not restrict" button when endDate is null', () => {
      portalRender(<SetPeriodModal {...defaultProps} endDate={null} />);
      expect(
        screen.queryByText('delegations.setAccess.setPeriodModal.doNotRestrict'),
      ).not.toBeInTheDocument();
    });

    it('shows "set current date" button when startDate is in the future', () => {
      portalRender(<SetPeriodModal {...defaultProps} startDate="2026-09-30T00:00:00.000Z" />);
      expect(
        screen.getByText('delegations.setAccess.setPeriodModal.setCurrentDate'),
      ).toBeInTheDocument();
    });

    it('hides "set current date" button when startDate is today', () => {
      portalRender(<SetPeriodModal {...defaultProps} startDate="2026-09-21T00:00:00.000Z" />);
      expect(
        screen.queryByText('delegations.setAccess.setPeriodModal.setCurrentDate'),
      ).not.toBeInTheDocument();
    });
  });
});
