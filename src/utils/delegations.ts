import { formatLocalizedTime } from '#web-components/utils';
import { DELEGATION_DATE_FORMAT } from 'constants/delegations';

type TranslateFunction = (key: string, options?: Record<string, unknown>) => string;

export const getPermissionPeriodText = (
  t: TranslateFunction,
  language: string,
  startDate: string | null,
  endDate: string | null,
): string => {
  const formattedStart = startDate
    ? formatLocalizedTime(new Date(startDate), language, DELEGATION_DATE_FORMAT)
    : null;
  const formattedEnd = endDate
    ? formatLocalizedTime(new Date(endDate), language, DELEGATION_DATE_FORMAT)
    : null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startDateObj = startDate ? new Date(startDate) : null;
  if (startDateObj) startDateObj.setHours(0, 0, 0, 0);
  const isStartToday = startDateObj ? startDateObj.getTime() === today.getTime() : false;

  if (!isStartToday && formattedStart && formattedEnd) {
    return t(
      'delegations.setAccess.serviceControlPanel.dateRangeFromTo',
      { startDate: formattedStart, endDate: formattedEnd },
    );
  }
  if (!isStartToday && formattedStart) {
    return t('delegations.setAccess.serviceControlPanel.fromDateUntilRevoked', { startDate: formattedStart });
  }
  if (formattedEnd) {
    return t('delegations.setAccess.serviceControlPanel.tillDate', { endDate: formattedEnd });
  }
  return t('delegations.setAccess.serviceControlPanel.untilRevoked');
};
