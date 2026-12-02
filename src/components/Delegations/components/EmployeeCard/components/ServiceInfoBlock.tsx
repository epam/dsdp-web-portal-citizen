import React, { useState } from 'react';
import { Box } from '@material-ui/core';
import { Button, ButtonVariants, Typography } from '#web-components/index';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { CalendarDotsIcon, CaretDownIcon } from '@phosphor-icons/react';
import { DelegationService } from 'api/delegations';
import { getPermissionPeriodText } from 'utils/delegations';
import { useStyles } from './ServiceInfoBlock.styles';

type ServiceInfoBlockProps = {
  services: DelegationService[];
};

export default function ServiceInfoBlock({ services }: ServiceInfoBlockProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t, i18n } = useTranslation('pages');
  const classes = useStyles();

  const handleExpand = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <Box>
      <Box
        className={clsx(classes.header, { [classes.headerEmpty]: !services.length })}
        onClick={services.length ? handleExpand : undefined}
      >
        <Typography variant="h5">
          {services.length === 0
            ? t('delegations.hasAccessNone')
            : t('delegations.hasAccess', { count: services.length })}
        </Typography>
        {!!services.length && (
          <Button variant={ButtonVariants.link}>
            <CaretDownIcon size={24} className={clsx(classes.caretIcon, { [classes.caretIconUp]: isOpen })} />
          </Button>
        )}
      </Box>
      <Box className={clsx(classes.servicesContainer, { [classes.servicesContainerOpen]: isOpen })}>
        {services.map((service) => (
          <Box key={service.serviceId} className={classes.serviceItem}>
            <Typography variant="textRegular" className={classes.serviceItemSeparator}>-</Typography>
            <Box className={classes.serviceItemContent}>
              <Typography variant="textRegular">{service.serviceName}</Typography>
              <Box className={classes.serviceItemPeriod}>
                <CalendarDotsIcon size={18} />
                <Typography variant="textSmallCompact">
                  {getPermissionPeriodText(t, i18n.language, service.startDate, service.endDate)}
                </Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
