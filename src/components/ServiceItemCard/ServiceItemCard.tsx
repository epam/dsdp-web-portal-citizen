import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useNavigate } from 'react-router';
import clsx from 'clsx';
import {
  ArrowRightIcon, BuildingsIcon, ClockCountdownIcon, CreditCardIcon,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import Typography from '#web-components/components/Typography';
import { CmsFlatMedia } from 'api/cms';
import { ROUTES } from 'constants/routes';
import CmsImage from 'components/CmsImage';
import styles from './ServiceItemCard.styles';

export interface ServiceCardData {
  id?: number;
  documentId?: string;
  title: string;
  description: string;
  icon?: CmsFlatMedia | null;
  cost?: string | null;
  processingTime?: string | null;
  provider?: { name: string } | null;
}

export interface ServiceItemCardProps {
  service: ServiceCardData;
  defaultImage?: CmsFlatMedia | null;
  onClick?: () => void;
  className?: string;
  'data-xpath'?: string;
  // replaces the arrow and makes the card itself non-clickable
  actions?: React.ReactNode;
  imageSrc?: string;
}

const useStyles = makeStyles(styles, { name: 'ServiceItemCard' });

export default function ServiceItemCard({
  service,
  defaultImage,
  onClick,
  className,
  'data-xpath': dataXpath,
  actions,
  imageSrc,
}: Readonly<ServiceItemCardProps>) {
  const classes = useStyles();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const cmsMedia = service.icon ?? defaultImage ?? null;
  const isClickable = !actions;

  const openService = () => {
    if (onClick) {
      onClick();
    } else if (service.documentId) {
      void navigate(ROUTES.SERVICE_DESCRIPTION.replace(':serviceId', service.documentId));
    }
  };

  // Attributes the editor left empty are not shown at all.
  const attributes = [
    {
      key: 'owner',
      Icon: BuildingsIcon,
      label: t('pages:servicePage.serviceOwnerLabel'),
      value: service.provider?.name,
    },
    {
      key: 'cost',
      Icon: CreditCardIcon,
      label: t('pages:servicePage.costLabel'),
      value: service.cost,
    },
    {
      key: 'time',
      Icon: ClockCountdownIcon,
      label: t('pages:servicePage.processingTimeLabel'),
      value: service.processingTime,
    },
  ].filter((attribute) => attribute.value?.trim());

  return (
    <Box
      className={clsx(classes.root, { [classes.clickable]: isClickable }, className)}
      data-xpath={dataXpath}
      role={isClickable ? 'link' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? openService : undefined}
      onKeyDown={(event) => event.key === 'Enter' && isClickable && openService()}
      data-disable-in-preview
    >
      {(imageSrc || cmsMedia) && (
        <Box className={classes.image}>
          {imageSrc ? (
            <img src={imageSrc} alt={service.title} />
          ) : (
            cmsMedia && <CmsImage media={cmsMedia} fallbackAlt={service.title} />
          )}
        </Box>
      )}

      <Box className={classes.content}>
        <Box className={classes.textBlock}>
          <Typography variant="h2" className={classes.title}>{service.title}</Typography>
          <Typography variant="textBig" className={classes.descriptionText}>{service.description}</Typography>

          {attributes.length > 0 && (
            <Box className={classes.attributes}>
              {attributes.map(({
                key, Icon, label, value,
              }) => (
                <Box key={key} className={classes.attribute}>
                  <Icon size={24} className={classes.attributeIcon} />
                  <Box className={classes.attributeText}>
                    <Typography variant="textSmall" className={classes.attributeLabel}>{label}</Typography>
                    <Typography variant="accentMediumCompact">{value}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {actions ?? <ArrowRightIcon size={24} className={classes.arrow} />}
      </Box>
    </Box>
  );
}
