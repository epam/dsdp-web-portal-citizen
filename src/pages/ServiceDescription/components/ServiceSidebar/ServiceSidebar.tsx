import React from 'react';
import { getPublicImageUrl } from 'utils/image';
import { Box, Theme, useMediaQuery } from '@material-ui/core';
import {
  BuildingsIcon,
  CreditCardIcon,
  ClockCountdownIcon,
  PhoneIcon,
  EnvelopeSimpleIcon,
  CalendarBlankIcon,
  GlobeSimpleIcon,
} from '@phosphor-icons/react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { DigitalServiceDetails } from 'api/cms';
import Button, { ButtonVariants } from '#web-components/components/Button';
import Typography from '#web-components/components/Typography';
import DetailRow from 'components/HelpDesk/DetailRow';
import { useStyles } from './ServiceSidebar.styles';

export interface ServiceSidebarProps {
  serviceDescription: DigitalServiceDetails;
  onApplyClick: () => void;
  isApplyDisabledByRole?: boolean;
  className?: string;
}

export default function ServiceSidebar({
  serviceDescription,
  onApplyClick,
  isApplyDisabledByRole,
  className,
}: Readonly<ServiceSidebarProps>) {
  const classes = useStyles();
  const { t } = useTranslation();
  const isDesktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('tabletL'));
  const {
    provider,
    cost,
    processingTime,
    applyButton,
    helpdesk,
    serviceKey,
  } = serviceDescription;

  const isApplyDisabled = (!serviceKey && !applyButton?.externalUrl) || !!isApplyDisabledByRole;

  const hasHelpdeskContent = helpdesk && (
    helpdesk.phone || helpdesk.email || helpdesk.workingHours || helpdesk.website
  );

  return (
    <Box className={clsx(classes.sidebar, className)}>
      {provider?.logo?.url && (
        <img
          src={getPublicImageUrl(provider.logo.url)}
          alt={provider.logo.alternativeText ?? provider.name}
          className={classes.logo}
        />
      )}

      <Box className={classes.detailsContainer}>
        {provider?.name && (
          <DetailRow
            variant="plain"
            icon={<BuildingsIcon size={24} />}
            label={t('servicePage.serviceOwnerLabel')}
            value={provider.name}
            isTruncated={false}
          />
        )}

        {cost && (
          <DetailRow
            variant="plain"
            icon={<CreditCardIcon size={24} />}
            label={t('servicePage.costLabel')}
            value={cost}
            isTruncated={false}
          />
        )}

        {processingTime && (
          <DetailRow
            variant="plain"
            icon={<ClockCountdownIcon size={24} />}
            label={t('servicePage.processingTimeLabel')}
            value={processingTime}
            isTruncated={false}
          />
        )}
      </Box>

      <Button
        fullWidth={isDesktop}
        variant={ButtonVariants.secondary}
        onClick={onApplyClick}
        disabled={isApplyDisabled}
        size={isDesktop ? 'large' : 'medium'}
        className={clsx({ [classes.ctaCompact]: !isDesktop })}
        data-disable-in-preview
      >
        <Typography variant="accentRegular">
          {applyButton?.label ?? t('servicePage.applyNowLabel')}
        </Typography>
      </Button>

      {hasHelpdeskContent && (
        <Box className={classes.helpdeskSection}>
          {helpdesk.title && (
            <Typography variant="accentBig">{helpdesk.title}</Typography>
          )}

          {helpdesk.phone && (
            <DetailRow
              variant="plain"
              icon={<PhoneIcon size={24} />}
              label={t('servicePage.phoneLabel')}
              type="phone"
              value={helpdesk.phone}
              note={helpdesk.phoneNote}
              isTruncated={false}
            />
          )}

          {helpdesk.email && (
            <DetailRow
              variant="plain"
              icon={<EnvelopeSimpleIcon size={24} />}
              label={t('servicePage.emailLabel')}
              type="email"
              value={helpdesk.email}
              isTruncated={false}
            />
          )}

          {helpdesk.workingHours && (
            <DetailRow
              variant="plain"
              icon={<CalendarBlankIcon size={24} />}
              label={t('servicePage.workingHoursLabel')}
              value={helpdesk.workingHours}
              isTruncated={false}
            />
          )}

          {helpdesk.website && (
            <DetailRow
              variant="plain"
              icon={<GlobeSimpleIcon size={24} />}
              label={t('servicePage.websiteLabel')}
              type="link"
              title={helpdesk.website}
              value={helpdesk.website}
              displayedValue={helpdesk.websiteLabel || helpdesk.website}
              isTruncated={false}
            />
          )}
        </Box>
      )}
    </Box>
  );
}
