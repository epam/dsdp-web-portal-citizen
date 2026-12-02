import React from 'react';
import { Box, makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import Typography from '#web-components/components/Typography';
import Button, { ButtonVariants } from '#web-components/components/Button';
import emptyStateBg from 'assets/empty-state-bg.svg';
import magnifyingGlassFail from 'assets/magnifying-glass-fail.svg';
import styles from './SearchEmptyState.styles';

export interface SearchEmptyStateProps {
  initial?: boolean;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

const useStyles = makeStyles(styles, { name: 'SearchEmptyState' });

export default function SearchEmptyState({
  initial,
  hasActiveFilters,
  onResetFilters,
}: Readonly<SearchEmptyStateProps>) {
  const classes = useStyles();
  const { t } = useTranslation('pages');

  if (initial) {
    return (
      <Box className={classes.initialRoot}>
        <Box className={classes.initialIconWrap}>
          <img src={emptyStateBg} alt="" className={classes.initialIconBg} />
          <MagnifyingGlassIcon size={48} weight="light" className={classes.initialIcon} />
        </Box>
        <Box className={classes.textBlock}>
          <Typography variant="h4" className={classes.title}>
            {t('searchPage.emptyState.initialTitle')}
          </Typography>
          <Typography variant="textRegular" className={classes.description}>
            {t('searchPage.emptyState.initialDescription')}
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className={classes.root}>
      <Box className={classes.initialIconWrap}>
        <img src={emptyStateBg} alt="" className={classes.initialIconBg} />
        <img src={magnifyingGlassFail} alt="" className={classes.initialIcon} />
      </Box>
      <Box className={classes.textBlock}>
        <Typography variant="h4" className={classes.title}>
          {t(hasActiveFilters
            ? 'searchPage.emptyState.filtersTitle'
            : 'searchPage.emptyState.title')}
        </Typography>
        {!hasActiveFilters && (
          <Typography variant="textRegular" className={classes.description}>
            {t('searchPage.emptyState.description')}
          </Typography>
        )}
      </Box>
      {hasActiveFilters && onResetFilters && (
        <Button
          variant={ButtonVariants.secondary}
          onClick={onResetFilters}
          className={classes.resetButton}
        >
          {t('searchPage.emptyState.resetFilters')}
        </Button>
      )}
    </Box>
  );
}
