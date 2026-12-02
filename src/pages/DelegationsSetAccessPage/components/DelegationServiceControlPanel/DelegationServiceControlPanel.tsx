import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, makeStyles } from '@material-ui/core';
import { Typography } from '#web-components/index';
import { DelegationServiceAvailable } from 'api/delegations';
import styles from './DelegationServiceControlPanel.styles';
import DelegationControlButtons from '../DelegationControlButtons';
import DelegationServiceCard from '../DelegationServiceCard';

type DelegationServiceControlPanelProps = {
  services: DelegationServiceAvailable[];
  disabled?: boolean;
  toggleServiceLoadingIds?: string[];
  handleSingleServiceToggle: (serviceId: string, enabled: boolean) => void;
  handleEditPermissionPeriod: (serviceId: string) => void;
  handleAllowAll: () => void;
  handleDisallowAll: () => void;
};

const useStyles = makeStyles(styles, { name: 'DelegationServiceControlPanel' });

export default function DelegationServiceControlPanel({
  services,
  disabled,
  toggleServiceLoadingIds = [],
  handleSingleServiceToggle,
  handleEditPermissionPeriod,
  handleDisallowAll,
  handleAllowAll,
}: DelegationServiceControlPanelProps) {
  const { t } = useTranslation('pages');
  const classes = useStyles();

  const isDisallowDisabled = services.every((service) => !service.enabled);
  const isAllowDisabled = services.every((service) => service.enabled);

  return (
    <Box>
      <Box className={classes.header}>
        <Typography variant="h5">{t('delegations.setAccess.serviceControlPanel.title')}</Typography>
        <DelegationControlButtons
          disabled={disabled}
          isAllowDisabled={isAllowDisabled}
          isDisallowDisabled={isDisallowDisabled}
          handleAllowAll={handleAllowAll}
          handleDisallowAll={handleDisallowAll}
        />
      </Box>
      <Box className={classes.services}>
        {services.map((service) => (
          <DelegationServiceCard
            key={service.serviceId}
            service={service}
            disabled={disabled}
            isLoading={toggleServiceLoadingIds.includes(service.serviceId)}
            handleToggle={handleSingleServiceToggle}
            handleEditPeriod={handleEditPermissionPeriod}
          />
        ))}
      </Box>
    </Box>
  );
}
