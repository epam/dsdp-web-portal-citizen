import { ButtonVariants, Typography } from '#web-components/index';
import { Box } from '@material-ui/core';
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { EmployeeLookupResult } from 'api/delegations';
import Button from '#web-components/components/Button';
import EmployeeCard from 'components/Delegations/components/EmployeeCard';
import { useStyles } from './FoundEmployee.styles';

type FoundEmployeeProps = {
  foundEmployee: EmployeeLookupResult;
  handleBackButton: () => void;
  handleSetAccessButton: () => void;
  handleRemoveEmployee?: () => void;
  handleAppLog?: () => void;
};

const FoundEmployee: FC<FoundEmployeeProps> = ({
  foundEmployee, handleBackButton, handleSetAccessButton, handleRemoveEmployee, handleAppLog,
}) => {
  const { t } = useTranslation('pages');
  const classes = useStyles();
  const title = foundEmployee.id ? t('delegations.foundDelegation') : t('delegations.foundEmployee');

  return (
    <Box className={classes.wrapper}>
      <Typography variant="h5">{title}</Typography>

      <Box className={classes.container}>
        <EmployeeCard
          readonly={false}
          data={foundEmployee}
          handleSetAccessButtonClick={handleSetAccessButton}
          removeEmployee={handleRemoveEmployee ?? (() => {})}
          handleAppLog={handleAppLog ?? (() => {})}
        />
      </Box>

      <Button
        onClick={handleBackButton}
        variant={ButtonVariants.secondary}
        size="large"
      >
        {t('delegations.backToSearch')}
      </Button>
    </Box>
  );
};

export default FoundEmployee;
