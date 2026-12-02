import React from 'react';
import { Box } from '@material-ui/core';
import Typography from '#web-components/components/Typography';
import { ROUTES } from 'constants/routes';
import { useTranslation } from 'react-i18next';
import EntityBreadcrumbs from 'components/EntityBreadcrumbs';

import type { DigitalServiceDetails } from 'api/cms';

export interface ServiceHeaderProps {
  serviceDescription: DigitalServiceDetails | null;
  className?: string;
}

export default function ServiceHeader({
  serviceDescription,
  className,
}: Readonly<ServiceHeaderProps>) {
  const { t } = useTranslation();

  return (
    <Box className={className}>
      <EntityBreadcrumbs
        items={[
          { label: t('components:breadcrumbs.homePage'), path: ROUTES.HOME },
          { label: t('components:breadcrumbs.services'), path: ROUTES.SERVICE_CATALOG },
          { label: serviceDescription?.title ?? '' },
        ]}
      />
      {serviceDescription && (
        <Typography variant="h1">
          {serviceDescription.title}
        </Typography>
      )}
    </Box>
  );
}
