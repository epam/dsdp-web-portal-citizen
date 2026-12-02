import React from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import illustration from 'assets/empty-state.png';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { ROUTES } from 'constants/routes';

import styles from './EmptyState.styles';

export type EmptyStateContentType = 'services' | 'guides' | 'news';

export interface EmptyStateProps {
  contentType: EmptyStateContentType;
  // where BACK leads when the page was opened directly and there is no history to go back to
  fallbackPath?: string;
  className?: string;
}

const useStyles = makeStyles(styles, { name: 'EmptyState' });

export default function EmptyState({
  contentType, fallbackPath = ROUTES.HOME, className,
}: Readonly<EmptyStateProps>) {
  const classes = useStyles();
  const { t } = useTranslation('components');
  const navigate = useNavigate();

  const handleBack = () => {
    // react-router numbers the history entries it creates; index 0 is the page the session started on
    const hasPreviousPage = (window.history.state?.idx ?? 0) > 0;

    if (hasPreviousPage) {
      void navigate(-1);
      return;
    }

    void navigate(fallbackPath);
  };

  return (
    <div className={clsx(classes.root, className)} data-testid="empty-state" data-content-type={contentType}>
      <img src={illustration} alt="" className={classes.illustration} />
      <div className={classes.textContent}>
        <Typography variant="h4" className={classes.title}>
          {t(`emptyState.${contentType}.title`)}
        </Typography>
        <Typography variant="textRegular" className={classes.message}>
          {t(`emptyState.${contentType}.message`)}
        </Typography>
      </div>
      <Button
        variant={ButtonVariants.secondary}
        onClick={handleBack}
      >
        {t('emptyState.backButton')}
      </Button>
    </div>
  );
}
