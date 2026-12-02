import React, { useMemo } from 'react';
import { makeStyles } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import {
  CaretLineLeftIcon, CaretLeftIcon, CaretRightIcon, CaretLineRightIcon,
} from '@phosphor-icons/react';
import styles from './Pagination.styles';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

const MAX_VISIBLE_PAGES = 5;

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= MAX_VISIBLE_PAGES + 2) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  if (current <= MAX_VISIBLE_PAGES - 1) {
    return [
      ...Array.from({ length: MAX_VISIBLE_PAGES }, (_, i) => i + 1),
      'ellipsis',
      total,
    ];
  }

  if (current >= total - (MAX_VISIBLE_PAGES - 2)) {
    return [
      1,
      'ellipsis',
      ...Array.from({ length: MAX_VISIBLE_PAGES }, (_, i) => total - MAX_VISIBLE_PAGES + 1 + i),
    ];
  }

  return [
    1,
    'ellipsis',
    ...Array.from({ length: 3 }, (_, i) => current - 1 + i),
    'ellipsis',
    total,
  ];
}

const useStyles = makeStyles(styles, { name: 'Pagination' });

export default function Pagination({ page, pageCount, onPageChange }: Readonly<PaginationProps>) {
  const classes = useStyles();
  const { t } = useTranslation('components');

  const pageNumbers = useMemo(() => getPageNumbers(page, pageCount), [page, pageCount]);

  if (pageCount <= 1) return null;

  return (
    <nav className={classes.root} aria-label="pagination">
      <button
        type="button"
        className={classes.navButton}
        onClick={() => onPageChange(1)}
        disabled={page === 1}
        aria-label={t('pagination.firstPage')}
      >
        <CaretLineLeftIcon size={16} />
      </button>
      <button
        type="button"
        className={classes.navButton}
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label={t('pagination.previousPage')}
      >
        <CaretLeftIcon size={16} />
      </button>

      {pageNumbers.map((item, index) => {
        if (item === 'ellipsis') {
          return (
            // eslint-disable-next-line react/no-array-index-key
            <span key={`ellipsis-${index}`} className={classes.ellipsis}>
              ...
            </span>
          );
        }
        const isActive = item === page;
        return (
          <button
            key={item}
            type="button"
            className={clsx(classes.pageButton, isActive && classes.pageButtonActive)}
            onClick={() => !isActive && onPageChange(item)}
            aria-label={t('pagination.page', { page: item })}
            aria-current={isActive ? 'page' : undefined}
          >
            {item}
          </button>
        );
      })}

      <button
        type="button"
        className={classes.navButton}
        onClick={() => onPageChange(page + 1)}
        disabled={page === pageCount}
        aria-label={t('pagination.nextPage')}
      >
        <CaretRightIcon size={16} />
      </button>
      <button
        type="button"
        className={classes.navButton}
        onClick={() => onPageChange(pageCount)}
        disabled={page === pageCount}
        aria-label={t('pagination.lastPage')}
      >
        <CaretLineRightIcon size={16} />
      </button>
    </nav>
  );
}
