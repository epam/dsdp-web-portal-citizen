import React from 'react';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { BuildingOfficeIcon, SuitcaseSimpleIcon, UserIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import Typography from '#web-components/components/Typography';
import { BUSINESS_ROLES, BUSINESS_ROLE_LABEL_KEYS } from 'constants/roles';
import styles from './ServiceRoleTag.styles';

const ROLE_ICONS: Record<BUSINESS_ROLES, React.ComponentType<{ size?: number; className?: string }>> = {
  [BUSINESS_ROLES.BUSINESS_USER]: BuildingOfficeIcon,
  [BUSINESS_ROLES.BUSINESS_USER_HAS_STAMP]: BuildingOfficeIcon,
  [BUSINESS_ROLES.ENTREPRENEUR]: SuitcaseSimpleIcon,
  [BUSINESS_ROLES.ENTREPRENEUR_HAS_STAMP]: SuitcaseSimpleIcon,
  [BUSINESS_ROLES.NATURAL_PERSON]: UserIcon,
};

export interface ServiceRoleTagProps {
  role: BUSINESS_ROLES;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'ServiceRoleTag' });

export default function ServiceRoleTag({
  role,
  className,
}: Readonly<ServiceRoleTagProps>) {
  const classes = useStyles();
  const { t } = useTranslation('domains');
  const Icon = ROLE_ICONS[role];

  return (
    <span className={clsx(classes.root, className)}>
      <Icon size={16} className={classes.icon} />
      <Typography variant="textSmall">{t(BUSINESS_ROLE_LABEL_KEYS[role])}</Typography>
    </span>
  );
}
