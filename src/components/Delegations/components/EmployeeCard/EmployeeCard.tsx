import React, { FC } from 'react';
import { Box } from '@material-ui/core';
import { Typography } from '#web-components/index';
import { useTranslation } from 'react-i18next';
import { formatLocalizedTime } from '#web-components/utils';
import { EmployeeLookupResult } from 'api/delegations';
import { DELEGATION_DATE_FORMAT } from 'constants/delegations';
import { useStyles } from './EmployeeCard.styles';
import AddSetButton from './components/AddSetButton';
import ServiceInfoBlock from './components/ServiceInfoBlock';

type EmployeeCardProps =
  | { readonly: true; data: EmployeeLookupResult }
  | {
    readonly: false;
    data: EmployeeLookupResult;
    handleSetAccessButtonClick: () => void;
    removeEmployee: () => void,
    handleAppLog?: () => void,
    hideServiceInfo?: boolean
  };

const EmployeeCard: FC<EmployeeCardProps> = (props) => {
  const {
    data, readonly, handleSetAccessButtonClick, handleAppLog, removeEmployee, hideServiceInfo = false,
  } = props as EmployeeCardProps &
  { handleSetAccessButtonClick?: () => void; removeEmployee?: () => void;
    hideServiceInfo?: boolean; handleAppLog?: () => void };
  const { t, i18n } = useTranslation('pages');
  const classes = useStyles();
  const lastUpdateDate = data.updatedAt
    ? formatLocalizedTime(new Date(data.updatedAt), i18n.language, DELEGATION_DATE_FORMAT) : null;

  const isDelegation = !!data.id;

  return (
    <Box className={classes.container}>
      <Box className={classes.header}>
        <Typography variant="accentXLBold">{data.employeeFullName}</Typography>
        {!readonly && (
          <AddSetButton
            handleSetAccess={handleSetAccessButtonClick}
            isDelegation={isDelegation}
            placement="header"
            removeEmployee={removeEmployee}
            handleAppLog={handleAppLog}
          />
        )}
      </Box>

      <Box className={classes.infoBlock}>
        <Box className={classes.infoBlockItem}>
          <Typography variant="accentMedium">{t('delegations.idCard')}</Typography>
          <Typography variant="textRegular">{data.documentNumber}</Typography>
        </Box>
        <Box className={classes.infoBlockItem}>
          <Typography variant="accentMedium">{t('delegations.pin')}</Typography>
          <Typography variant="textRegular">{data.employeePin}</Typography>
        </Box>
        {lastUpdateDate && (
          <Box className={classes.infoBlockItem}>
            <Typography variant="accentMedium">{t('delegations.lastUpdate')}</Typography>
            <Typography variant="textRegular">
              {t('delegations.updatedBy', { date: lastUpdateDate, fullName: data.lastUpdatedByName })}
            </Typography>
          </Box>
        )}
      </Box>

      {!readonly && isDelegation && !hideServiceInfo && (
        <ServiceInfoBlock services={data.services ?? []} />
      )}

      {!readonly && (
        <AddSetButton
          handleSetAccess={handleSetAccessButtonClick}
          isDelegation={isDelegation}
          placement="footer"
          removeEmployee={removeEmployee}
          handleAppLog={handleAppLog}
        />
      )}
    </Box>
  );
};

export default EmployeeCard;
