import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import { useTranslation } from 'react-i18next';
import Button, { ButtonVariants } from '#web-components/components/Button';
import styles from './PersonalRecommendations.styles';

export type PersonalRecommendationsProps = {
  className?: string;
};

const useStyles = makeStyles(styles, { name: 'PersonalRecommendations' });

export default function PersonalRecommendations({ className }: Readonly<PersonalRecommendationsProps>) {
  const classes = useStyles();
  const { t } = useTranslation('components');
  return (
    <Box className={clsx(classes.root, className)}>
      <Typography variant="h4">{t('personalRecommendations.header')}</Typography>
      <Typography variant="textRegular">{t('personalRecommendations.description')}</Typography>
      <Button className={classes.button} variant={ButtonVariants.secondary}>
        {t('personalRecommendations.buttonCaption')}
      </Button>
    </Box>
  );
}
