import React, { useState, useCallback } from 'react';
import {
  Box, makeStyles, useMediaQuery, useTheme,
} from '@material-ui/core';
import clsx from 'clsx';
import { CaretDownIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import DropdownMenu from '#web-components/components/DropdownMenu';
import BottomSheet from '#web-components/components/BottomSheet';
import MenuList from '#web-components/components/MenuList';
import MenuItem from '#web-components/components/MenuList/components/MenuItem';
import Typography from '#web-components/components/Typography';
import type { SearchPublishedFilter } from 'api/search';
import type { ServiceCategory } from 'api/cms';
import styles from './FilterBar.styles';

const TYPE_OPTIONS = ['all', 'service', 'guide', 'news'] as const;
export type TypeFilterValue = typeof TYPE_OPTIONS[number];

const PUBLISHED_OPTIONS: SearchPublishedFilter[] = ['all', 'week', 'month', 'year'];

type ActiveSheet = 'type' | 'category' | 'published' | null;

export interface FilterBarProps {
  type: TypeFilterValue;
  category: string | null;
  categoryOptions: ServiceCategory[];
  published: SearchPublishedFilter;
  onTypeChange: (value: TypeFilterValue) => void;
  onCategoryChange: (value: string | null) => void;
  onPublishedChange: (value: SearchPublishedFilter) => void;
}

const useStyles = makeStyles(styles, { name: 'SearchFilterBar' });

function TriggerButton({
  label, active, classes,
}: { label: string; active: boolean; classes: ReturnType<typeof useStyles> }) {
  return (
    <Box
      component="span"
      className={clsx(classes.triggerButton, active)}
    >
      <Typography
        variant="accentSmallCompact"
        component="span"
        title={label}
        className={classes.triggerLabel}
      >
        {label}
      </Typography>
      <CaretDownIcon size={18} className={classes.triggerIcon} />
    </Box>
  );
}

export default function FilterBar({
  type, category, categoryOptions, published,
  onTypeChange, onCategoryChange, onPublishedChange,
}: Readonly<FilterBarProps>) {
  const classes = useStyles();
  const { t } = useTranslation('pages');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('tabletL'));

  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);

  const closeSheet = useCallback(() => setActiveSheet(null), []);

  const typeLabel = type === 'all'
    ? t('searchPage.filters.type.all')
    : t(`searchPage.filters.type.${type}`);

  const publishedLabel = published === 'all'
    ? t('searchPage.filters.published.all')
    : t(`searchPage.filters.published.${published}`);

  const categoryLabel = category || t('searchPage.filters.categoriesTitle');

  const handleTypeChange = useCallback((value: TypeFilterValue) => {
    onTypeChange(value);
    closeSheet();
  }, [onTypeChange, closeSheet]);

  const handleCategoryClick = useCallback((name: string | null) => {
    onCategoryChange(name);
    closeSheet();
  }, [onCategoryChange, closeSheet]);

  const handlePublishedChange = useCallback((value: SearchPublishedFilter) => {
    onPublishedChange(value);
    closeSheet();
  }, [onPublishedChange, closeSheet]);

  if (isMobile) {
    return (
      <>
        <Box className={classes.root}>
          {/* Type filter trigger */}
          <Box
            className={classes.mobileTriggerWrapper}
            role="button"
            tabIndex={0}
            onClick={() => setActiveSheet('type')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveSheet('type'); }}
          >
            <TriggerButton label={typeLabel} active={type !== 'all'} classes={classes} />
          </Box>

          {/* Category filter trigger */}
          <Box
            className={classes.mobileTriggerWrapper}
            role="button"
            tabIndex={0}
            onClick={() => setActiveSheet('category')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveSheet('category'); }}
          >
            <TriggerButton label={categoryLabel} active={!!category} classes={classes} />
          </Box>

          {/* Published filter trigger */}
          <Box
            className={classes.mobileTriggerWrapper}
            role="button"
            tabIndex={0}
            onClick={() => setActiveSheet('published')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveSheet('published'); }}
          >
            <TriggerButton label={publishedLabel} active={published !== 'all'} classes={classes} />
          </Box>
        </Box>

        {/* Type bottom sheet */}
        <BottomSheet open={activeSheet === 'type'} onToggleDrawer={(open) => !open && closeSheet()}>
          <MenuList className={classes.sheetMenu}>
            {TYPE_OPTIONS.map((option) => (
              <MenuItem
                key={option}
                selected={type === option}
                onClick={() => handleTypeChange(option)}
              >
                {t(`searchPage.filters.type.${option}`)}
              </MenuItem>
            ))}
          </MenuList>
        </BottomSheet>

        {/* Category bottom sheet */}
        <BottomSheet open={activeSheet === 'category'} onToggleDrawer={(open) => !open && closeSheet()}>
          <MenuList className={classes.sheetMenu}>
            <MenuItem
              selected={!category}
              onClick={() => handleCategoryClick(null)}
            >
              {t('searchPage.filters.categoriesTitle')}
            </MenuItem>
            {categoryOptions.map((cat) => (
              <MenuItem
                key={cat.documentId}
                selected={category === cat.name}
                onClick={() => handleCategoryClick(cat.name)}
              >
                {cat.name}
              </MenuItem>
            ))}
          </MenuList>
        </BottomSheet>

        {/* Published bottom sheet */}
        <BottomSheet open={activeSheet === 'published'} onToggleDrawer={(open) => !open && closeSheet()}>
          <MenuList className={classes.sheetMenu}>
            {PUBLISHED_OPTIONS.map((option) => (
              <MenuItem
                key={option}
                selected={published === option}
                onClick={() => handlePublishedChange(option)}
              >
                {t(`searchPage.filters.published.${option}`)}
              </MenuItem>
            ))}
          </MenuList>
        </BottomSheet>
      </>
    );
  }

  return (
    <Box className={classes.root}>
      {/* Type filter */}
      <DropdownMenu
        placement="bottom-start"
        hideIcon
        classes={classes.triggerWrapper}
        triggerElement={(
          <TriggerButton label={typeLabel} active={type !== 'all'} classes={classes} />
        )}
      >
        {TYPE_OPTIONS.map((option) => (
          <Box key={option} className={classes.menuItem}>
            <MenuItem
              selected={type === option}
              onClick={() => onTypeChange(option)}
            >
              {t(`searchPage.filters.type.${option}`)}
            </MenuItem>
          </Box>
        ))}
      </DropdownMenu>

      {/* Category filter */}
      <DropdownMenu
        placement="bottom-start"
        hideIcon
        classes={classes.triggerWrapper}
        triggerElement={(
          <TriggerButton
            label={categoryLabel}
            active={!!category}
            classes={classes}
          />
        )}
      >
        <Box className={classes.categoriesMenu}>
          <Box className={classes.menuItem}>
            <MenuItem
              selected={!category}
              onClick={() => onCategoryChange(null)}
            >
              {t('searchPage.filters.categoriesTitle')}
            </MenuItem>
          </Box>
          {categoryOptions.map((cat) => (
            <Box key={cat.documentId} className={classes.menuItem}>
              <MenuItem
                selected={category === cat.name}
                onClick={() => onCategoryChange(cat.name)}
              >
                {cat.name}
              </MenuItem>
            </Box>
          ))}
        </Box>
      </DropdownMenu>

      {/* Published filter */}
      <DropdownMenu
        placement="bottom-start"
        hideIcon
        classes={classes.triggerWrapper}
        triggerElement={(
          <TriggerButton label={publishedLabel} active={published !== 'all'} classes={classes} />
        )}
      >
        {PUBLISHED_OPTIONS.map((option) => (
          <Box key={option} className={classes.menuItem}>
            <MenuItem
              selected={published === option}
              onClick={() => onPublishedChange(option)}
            >
              {t(`searchPage.filters.published.${option}`)}
            </MenuItem>
          </Box>
        ))}
      </DropdownMenu>
    </Box>
  );
}
