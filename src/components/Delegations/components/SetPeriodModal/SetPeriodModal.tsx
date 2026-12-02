import React, { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { DateTime } from 'luxon';
import { CalendarDotsIcon, CalendarBlankIcon, XIcon } from '@phosphor-icons/react';
import { ButtonVariants, DateTimePicker, Typography } from '#web-components/index';
import Modal from '#web-components/components/Modal';
import { Box } from '@material-ui/core';
import Button from '#web-components/components/Button';
import { useStyles } from './SetPeriodModal.styles';

export type SetPeriodFormValues = {
  startDate: string | null;
  endDate: string | null;
};

export type SetPeriodModalProps = Readonly<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (values: SetPeriodFormValues) => void;
  startDate: string | null;
  endDate: string | null;
  serviceName: string;
  isLoading?: boolean;
}>;

const calendarIcon = <CalendarDotsIcon size={24} />;

const getEffectiveStartDate = (date: string | null) => date ?? DateTime.now().toLocal().toISODate();

const getEffectiveEndDate = (date: string | null) => (
  date ? DateTime.fromISO(date).toLocal().toISODate() : null
);

const formatStartDate = (date: string | null) => (
  date
    ? DateTime.fromISO(date, { zone: 'local' }).startOf('day').toUTC().toISO()
    : null
);

const formatEndDate = (date: string | null) => (
  date
    ? DateTime.fromISO(date, { zone: 'local' }).endOf('day').toUTC().toISO()
    : null
);

const SetPeriodModal: FC<SetPeriodModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  startDate,
  endDate,
  serviceName,
  isLoading,
}) => {
  const { t } = useTranslation(['pages', 'actions']);
  const classes = useStyles();

  const {
    control, handleSubmit, reset, setValue,
  } = useForm<SetPeriodFormValues>({
    defaultValues: { startDate: getEffectiveStartDate(startDate), endDate: getEffectiveEndDate(endDate) },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ startDate: getEffectiveStartDate(startDate), endDate: getEffectiveEndDate(endDate) });
    }
  }, [isOpen, startDate, endDate, reset]);

  const watchedStartDate = useWatch({ control, name: 'startDate' });
  const watchedEndDate = useWatch({ control, name: 'endDate' });

  const checkStartDateDisabled = (date?: string) => {
    if (!date) return true;
    const d = DateTime.fromISO(date).startOf('day').toLocal();
    const isBeforeToday = d < DateTime.now().startOf('day').toLocal();
    const isAfterEndDate = !!watchedEndDate
      && d > DateTime.fromISO(watchedEndDate, { zone: 'utc' }).startOf('day').toLocal();
    return !isBeforeToday && !isAfterEndDate;
  };

  const checkEndDateDisabled = (date?: string) => {
    if (!date || !watchedStartDate) return true;
    const d = DateTime.fromISO(date, { zone: 'utc' }).startOf('day').toLocal();
    const isBeforeToday = d < DateTime.now().startOf('day').toLocal();
    const isBeforeStartDate = d < DateTime.fromISO(watchedStartDate, { zone: 'utc' }).startOf('day').toLocal();
    return !isBeforeToday && !isBeforeStartDate;
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={<Typography variant="h1">{t('delegations.setAccess.setPeriodModal.title')}</Typography>}
      submitText={t('delegations.setAccess.setPeriodModal.confirm') as string}
      cancelText={t('actions:cancel') as string}
      onSubmit={handleSubmit(({ startDate: sd, endDate: ed }) => onConfirm({
        startDate: formatStartDate(sd),
        endDate: formatEndDate(ed),
      }))}
      submitBtnDisabled={isLoading}
      classes={{
        dialogActions: classes.dialogActions,
        dialogTitle: classes.dialogTitle,
        submitBtn: classes.submitBtn,
        dialogContent: classes.dialogContent,
        paper: classes.paper,
      }}
    >
      <Box className={classes.contentWrapper}>
        <Typography variant="h5" className={classes.subtitle}>
          {t('delegations.setAccess.setPeriodModal.services')}
        </Typography>
        <Typography variant="textRegular">{serviceName}</Typography>
        <Typography variant="h5" className={classes.permissionPeriodLabel}>
          {t('delegations.setAccess.serviceControlPanel.permissionPeriod')}
        </Typography>
        <Box className={classes.datesContainer}>
          <Box className={classes.datePickerRow}>
            <Typography
              variant="textRegular"
              className={classes.datePickerLabel}
            >
              {t('delegations.setAccess.setPeriodModal.starts')}
            </Typography>
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <DateTimePicker
                  id={`${serviceName}-start-date`}
                  value={field.value}
                  onChange={field.onChange}
                  checkDateDisabled={checkStartDateDisabled}
                  icon={calendarIcon}
                  enableTime={false}
                  format="dd.MM.yyyy"
                />
              )}
            />
            {watchedStartDate && DateTime.fromISO(watchedStartDate).startOf('day').toLocal()
              > DateTime.now().startOf('day').toLocal() && (
              <Button
                variant={ButtonVariants.link}
                startIcon={<CalendarBlankIcon />}
                onClick={() => setValue('startDate', DateTime.now().toISODate())}
              >
                {t('delegations.setAccess.setPeriodModal.setCurrentDate')}
              </Button>
            )}
          </Box>
          <Box className={classes.datePickerRow}>
            <Typography
              variant="textRegular"
              className={classes.datePickerLabel}
            >
              {t('delegations.setAccess.setPeriodModal.ends')}
            </Typography>
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <DateTimePicker
                  id={`${serviceName}-end-date`}
                  value={field.value}
                  onChange={field.onChange}
                  checkDateDisabled={checkEndDateDisabled}
                  icon={calendarIcon}
                  enableTime={false}
                  format="dd.MM.yyyy"
                  emptyValueLabel={t('delegations.setAccess.serviceControlPanel.untilRevoked') as string}
                />
              )}
            />
            {watchedEndDate && (
              <Button
                variant={ButtonVariants.link}
                startIcon={<XIcon />}
                onClick={() => setValue('endDate', null)}
              >
                {t('delegations.setAccess.setPeriodModal.doNotRestrict')}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

export default SetPeriodModal;
