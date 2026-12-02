import React, { useCallback, useMemo } from 'react';
import { makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { ErrorInfo } from '#shared/types/common';
import Typography from '#web-components/components/Typography';
import Button from '#web-components/components/Button';
import FlashMessage, { ViewType } from '#web-components/components/FlashMessage';
import Grid from '#web-components/components/Grid';
import { SystemErrorDescription, EmailSupportError } from '#web-components/components/Layouts/Error';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';
import { AllertIcon } from '#web-components/components/Icons';
import styles from './CriticalError.styles';

const useStyles = makeStyles(styles, { name: 'CriticalError' });

interface CriticalErrorProps {
  error: ErrorInfo
  pageName?: string;
}

export default function CriticalError({ error, pageName }: CriticalErrorProps) {
  const classes = useStyles();
  const { t } = useTranslation('components');

  const reloadPage = useCallback(() => {
    window.location.reload();
  }, []);

  const errorFields = useMemo(() => {
    const errorInfoFields = [{
      name: t('errorLayout.pageUrl'),
      value: window.location.href,
    }];
    if (error.traceId) {
      errorInfoFields.unshift({
        name: t('errorLayout.traceId'),
        value: error.traceId,
      });
    }
    return errorInfoFields;
  }, [error.traceId, t]);

  const message = pageName
    ? t('errorLayout.reloadSpecificPageAndContactAdministrator', { page: pageName })
    : t('errorLayout.reloadPageAndContactAdministrator');

  return (
    <Grid className={classes.root}>
      <Grid xs={12} tabletL={8}>
        <AllertIcon />
        <Typography variant="h2" className={classes.title}>
          {t('errorLayout.smthWentWrong')}
        </Typography>
        <Typography variant="textRegular" className={classes.message}>
          {message}
        </Typography>
        <FlashMessage
          viewType={ViewType.plain}
          size="small"
          status="service"
          title={t('errorLayout.systemErrorDescription')}
          xpathConfig={{ titleBlock: 'systemErrorDescription' }}
          iconsComponent={FlashMessageIcon}
          message={(
            <SystemErrorDescription
              fields={errorFields}
            />
        )}
        />
        <FlashMessage
          className={classes.supportEmail}
          viewType={ViewType.plain}
          size="small"
          status="warning"
          title={t('errorLayout.needHelp')}
          iconsComponent={FlashMessageIcon}
          message={(
            <EmailSupportError
              description={t('errorLayout.copySystemErrorDescription')}
              mail={{
                email: REGISTRY_ENVIRONMENT_VARIABLES.supportEmail,
                subject: t('errors:supportEmail.subject'),
                body: t('errors:supportEmail.body'),
              }}
              errorData={errorFields}
            />
        )}
        />
        <Button onClick={reloadPage} size="large" className={classes.button}>
          {t('errorLayout.reloadPage')}
        </Button>
      </Grid>
    </Grid>
  );
}
