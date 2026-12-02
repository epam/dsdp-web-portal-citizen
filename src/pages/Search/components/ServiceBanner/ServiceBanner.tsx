import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import Button, { ButtonVariants } from '#web-components/components/Button';
import Typography from '#web-components/components/Typography';
import { ROUTES } from 'constants/routes';
import styles from './ServiceBanner.styles';

const useStyles = makeStyles(styles, { name: 'ServiceBanner' });

export default function ServiceBanner() {
  const classes = useStyles();
  const { t } = useTranslation('pages');

  const handleViewCatalog = () => {
    window.open(ROUTES.SERVICE_CATALOG, '_blank', 'noopener,noreferrer');
  };

  return (
    <Box component="aside" className={classes.root}>
      <Typography variant="h4Landing" className={classes.title}>
        {t('searchPage.serviceBanner.title')}
      </Typography>
      <Typography variant="textBig" className={classes.description}>
        {t('searchPage.serviceBanner.description')}
      </Typography>
      <Button variant={ButtonVariants.primary} fullWidth className={classes.action} onClick={handleViewCatalog}>
        {t('searchPage.serviceBanner.action')}
      </Button>
    </Box>
  );
}
