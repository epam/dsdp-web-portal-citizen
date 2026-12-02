import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { Box, makeStyles } from '@material-ui/core';

import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { ErrorInfo } from '#shared/types/common';
import { cleanAsyncActionState } from 'store/asyncAction/slice';
import Tag from '#web-components/components/Tag';

import styles from './PublicError.styles';

const useStyles = makeStyles(styles, { name: 'PublicError' });

interface PublicErrorContent {
  dataXpath: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  actionTitle: string;
}

// Generic error shown for any status without a dedicated entry below.
const DEFAULT_PUBLIC_ERROR_CONTENT: PublicErrorContent = {
  dataXpath: 'public-error',
  tag: 'publicError.errorTag',
  title: 'publicError.errorTitle',
  subtitle: 'publicError.errorSubtitle',
  description: 'publicError.errorDescription',
  actionTitle: 'publicError.tryAgain',
};

// Register status-specific public errors here (values are i18n keys).
const PUBLIC_ERROR_CONTENT_BY_STATUS: Record<number, PublicErrorContent> = {
  404: {
    dataXpath: 'public-not-found',
    tag: 'publicNotFound.errorTag',
    title: 'publicNotFound.title',
    subtitle: 'publicNotFound.subtitle',
    description: 'publicNotFound.description',
    actionTitle: 'publicNotFound.backToHome',
  },
};

export interface PublicErrorProps {
  error?: ErrorInfo;
  errorSubtitle?: string;
  errorDescription?: string;
}

function PublicError({ error, errorSubtitle, errorDescription }: Readonly<PublicErrorProps>) {
  const { t } = useTranslation();
  const classes = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const backLink = error?.componentProps?.backLink;
  const content = (error?.httpStatus && PUBLIC_ERROR_CONTENT_BY_STATUS[error.httpStatus])
    || DEFAULT_PUBLIC_ERROR_CONTENT;

  const handleAction = useCallback(() => {
    if (backLink) {
      dispatch(cleanAsyncActionState());
      navigate(backLink);
      return;
    }
    globalThis.location.reload();
  }, [backLink, dispatch, navigate]);

  return (
    <Box className={classes.wrapper} data-xpath={content.dataXpath}>
      <div className={classes.inner}>
        <div className={classes.titleSection}>
          <Tag variant="filled" className={classes.errorTag}>
            {t(content.tag)}
          </Tag>
          <Typography variant="h1Landing" color="primary" align="center">
            {t(content.title)}
          </Typography>
        </div>

        <div className={classes.contentSection}>
          <div className={classes.textGroup}>
            <Typography
              variant="accentBig"
              color="primary"
              align="center"
              className={classes.subtitle}
            >
              {errorSubtitle ?? t(content.subtitle)}
            </Typography>
            <Typography
              variant="textRegular"
              color="secondary"
              align="center"
            >
              {errorDescription ?? t(content.description)}
            </Typography>
          </div>

          <Button
            className={classes.button}
            variant={ButtonVariants.secondary}
            size="large"
            onClick={handleAction}
          >
            {t(content.actionTitle)}
          </Button>
        </div>
      </div>
    </Box>
  );
}

export default PublicError;
