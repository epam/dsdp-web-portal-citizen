import React, { useCallback } from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { PencilSimpleIcon } from '@phosphor-icons/react';
import { IconButton, Typography } from '#web-components/index';
import { DelegationServiceAvailable } from 'api/delegations';
import { getPermissionPeriodText } from 'utils/delegations';
import { formatUTCDateTime } from '#web-components/utils';
import FullFiledSwitch from '#web-components/components/FullFiledSwitch';
import styles from './DelegationServiceCard.styles';

export interface DelegationServiceCardProps {
  service: DelegationServiceAvailable;
  disabled?: boolean;
  isLoading: boolean;
  handleToggle: (serviceId: string, enabled: boolean) => void;
  handleEditPeriod: (serviceId: string) => void;
}

const useStyles = makeStyles(styles, { name: 'DelegationServiceCard' });

export default function DelegationServiceCard({
  service, disabled, isLoading, handleToggle, handleEditPeriod,
}: Readonly<DelegationServiceCardProps>) {
  const { t, i18n } = useTranslation('pages');
  const classes = useStyles();

  const formatPermissionPeriod = useCallback(
    (startDate: string | null, endDate: string | null) => (
      getPermissionPeriodText(t, i18n.language, startDate, endDate)
    ),
    [i18n.language, t],
  );

  const handleEditPeriodClick = () => handleEditPeriod(service.serviceId);

  return (
    <Box className={classes.serviceCard}>
      <Box className={clsx(classes.bgPatternWrapper, { [classes.bgPatternWrapperVisible]: service.enabled })}>
        <Box className={clsx(classes.bgPattern, classes.bgPattern1)} />
        <Box className={clsx(classes.bgPattern, classes.bgPattern2)} />
        <Box className={clsx(classes.bgPattern, classes.bgPattern3)} />
      </Box>

      <Box className={classes.serviceCardGrid}>
        <Box className={classes.switchWrapper}>
          <FullFiledSwitch
            value={service.enabled}
            disabled={disabled || isLoading}
            onChange={() => handleToggle(service.serviceId, !service.enabled)}
          />
        </Box>

        <Typography
          variant="accentXLBold"
          className={clsx(classes.serviceName, { [classes.serviceNameDisabled]: !service.enabled })}
        >
          {service.serviceName}
        </Typography>

        <Typography variant="textRegular" className={classes.cardContentText}>
          {service.serviceDescription}
        </Typography>

        <Box
          className={clsx(
            classes.permissionPeriodContainer,
            { [classes.permissionPeriodContainerVisible]: service.enabled },
          )}
        >
          <Typography variant="h5" className={classes.permissionPeriodTitle}>
            {t('delegations.setAccess.serviceControlPanel.permissionPeriod')}
          </Typography>
          <Typography className={classes.permissionPeriodText}>
            {formatPermissionPeriod(service.startDate, service.endDate)}
          </Typography>
          <IconButton className={classes.editButton} onClick={handleEditPeriodClick}>
            <PencilSimpleIcon size={24} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
}
