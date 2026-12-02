import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { Box, makeStyles } from '@material-ui/core';
import MuiTooltip from '@material-ui/core/Tooltip';
import { ClassNameMap } from '@material-ui/core/styles/withStyles';
import clsx from 'clsx';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ROUTES } from 'constants/routes';
import { normalizeSearchQuery, isSearchQueryValid } from 'utils/searchQuery';
import { isPreviewEnabled } from 'utils/previewMode';
import IconButton from '#web-components/components/IconButton';
import { CloseIcon } from '#web-components/components/Icons';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import styles from './SearchInput.styles';

export type SearchInputProps = {
  placeholder: string;
  onCancel?: () => void;
  className?: string;
  autoFocus?: boolean;
  disableMaxWidth?: boolean;
  variant?: 'default' | 'hero';
  classes?: Partial<ClassNameMap<keyof ReturnType<typeof styles>>>;
  value?: string;
  onSubmit?: (value: string) => void;
};

const useStyles = makeStyles(styles, { name: 'PortalSearchInput' });

const SearchInput: React.FC<Readonly<SearchInputProps>> = ({
  placeholder,
  onCancel,
  className,
  autoFocus,
  disableMaxWidth,
  variant = 'default',
  classes: customClasses,
  value,
  onSubmit,
}) => {
  const classes = useStyles({ classes: customClasses, disableMaxWidth, variant });
  const navigate = useNavigate();
  const { t } = useTranslation('components');

  const pillRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchString, setSearchString] = useState(value ?? '');
  const [isFocused, setIsFocused] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (value !== undefined) {
      setSearchString(value);
    }
  }, [value]);

  const handleSubmit = useCallback(() => {
    // Search can be triggered both by the icon button and by Enter inside the input.
    // The keyboard path never produces a click, so the global preview click guard
    // cannot catch it — the check has to live here, on the single shared entry point.
    if (isPreviewEnabled()) {
      return;
    }

    const normalized = normalizeSearchQuery(searchString);
    if (!isSearchQueryValid(normalized)) {
      setValidationError(t('searchInput.validationMinLength'));
      return;
    }
    setValidationError(null);
    if (onSubmit) {
      onSubmit(normalized);
    } else {
      navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(normalized)}`);
    }
    onCancel?.();
  }, [searchString, navigate, t, onCancel, onSubmit]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchString(e.target.value);
    setValidationError(null);
  }, []);

  const handleClear = useCallback(() => {
    setSearchString('');
    setValidationError(null);
    inputRef.current?.focus();
    onSubmit?.('');
  }, [onSubmit]);

  const handlePillFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handlePillBlur = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsFocused(false);
      if (!searchString) {
        onCancel?.();
      }
    }
  }, [searchString, onCancel]);

  const isActive = isFocused || !!searchString;

  return (
    <Box className={clsx(classes.wrapper, className)}>
      <MuiTooltip
        title={validationError ?? ''}
        open={!!validationError}
        placement="bottom-start"
        classes={{
          tooltip: classes.validationTooltip,
          tooltipPlacementBottom: classes.validationTooltipPlacement,
        }}
        disableHoverListener
        disableFocusListener
        disableTouchListener
      >
        <div
          ref={pillRef}
          className={clsx(classes.root, { [classes.rootFocused]: isFocused })}
          role="search"
          onFocus={handlePillFocus}
          onBlur={handlePillBlur}
        >
          {!isActive && (
            <MagnifyingGlassIcon size={24} className={classes.searchIcon} />
          )}
          <input
            ref={inputRef}
            placeholder={placeholder}
            type="text"
            className={classes.inputField}
            value={searchString}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            maxLength={255}
          />
          {isActive && (
            <div className={classes.actions}>
              {searchString && (
                <IconButton className={classes.clearButton} onClick={handleClear}>
                  <CloseIcon />
                </IconButton>
              )}
              <IconButton
                className={classes.searchButton}
                onClick={handleSubmit}
                aria-label={t('searchInput.searchButton')}
              >
                <MagnifyingGlassIcon size={20} />
              </IconButton>
            </div>
          )}
        </div>
      </MuiTooltip>
    </Box>
  );
};

export default SearchInput;
