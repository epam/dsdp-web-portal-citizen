import React, {
  useLayoutEffect, useRef, useState, useMemo, useCallback,
} from 'react';
import {
  makeStyles, Popover,
} from '@material-ui/core';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { BUSINESS_ROLES } from 'constants/roles';
import ServiceRoleTag from 'components/ServiceRoleTag';
import Tag from '#web-components/components/Tag';

import styles, {
  GAP_PX, OVERFLOW_TAG_MIN_WIDTH, DROPDOWN_MAX_WIDTH_PX, DROPDOWN_AVAILABLE_WIDTH_PX, DROPDOWN_PADDING_PX,
} from './TagsContainer.styles';

export interface CategoryItem {
  id: string | number;
  name: string;
}

export interface TagsContainerProps {
  categories: CategoryItem[];
  roleTags?: BUSINESS_ROLES[];
  className?: string;
  isFlexDisabled?: boolean;
  isFullList?: boolean;
}

const useStyles = makeStyles(styles, { name: 'TagsContainer' });

export default function TagsContainer({
  categories = [],
  roleTags = [],
  className,
  isFlexDisabled,
  isFullList,
}: Readonly<TagsContainerProps>) {
  const classes = useStyles({ isFlexDisabled, isFullList });
  const { t } = useTranslation('components');
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [tagWidths, setTagWidths] = useState<number[]>([]);

  const allTags = useMemo(() => [
    ...roleTags.map((role, i) => ({ type: 'role' as const, id: `role-${role}-${i}`, role })),
    ...categories.map((cat) => ({ type: 'category' as const, id: cat.id, name: cat.name })),
  ], [roleTags, categories]);

  useLayoutEffect(() => {
    if (isFullList || !measureRef.current) return;
    const children = Array.from(measureRef.current.children) as HTMLElement[];
    const newWidths = children.map((el) => el.getBoundingClientRect().width);
    setTagWidths((prev) => (
      prev.length === newWidths.length && prev.every((w, i) => w === newWidths[i]) ? prev : newWidths
    ));
  }, [allTags, isFullList]);

  useLayoutEffect(() => {
    if (isFullList) return undefined;
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => setContainerWidth(entry.contentRect.width));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isFullList]);

  const visibleCount = useMemo(() => {
    if (isFullList) return allTags.length;
    if (!tagWidths.length || !containerWidth) return allTags.length;

    const totalWidth = tagWidths.reduce((sum, w, i) => sum + w + (i > 0 ? GAP_PX : 0), 0);
    if (totalWidth <= containerWidth) return allTags.length;

    const overflowSpace = GAP_PX + OVERFLOW_TAG_MIN_WIDTH;
    let usedWidth = 0;
    let count = 0;

    for (let i = 0; i < tagWidths.length; i += 1) {
      const addWidth = (i > 0 ? GAP_PX : 0) + tagWidths[i];
      const isLast = i === tagWidths.length - 1;
      if (usedWidth + addWidth + (isLast ? 0 : overflowSpace) <= containerWidth) {
        usedWidth += addWidth;
        count = i + 1;
      } else {
        break;
      }
    }

    return Math.max(1, count);
  }, [tagWidths, containerWidth, allTags.length, isFullList]);

  const dropdownMaxWidth = useMemo(() => {
    if (visibleCount >= tagWidths.length) return DROPDOWN_MAX_WIDTH_PX;
    const { widestRow, rowWidth } = tagWidths.slice(visibleCount).reduce(
      ({ rowWidth: rw, widestRow: wr }, w, i) => {
        const next = rw + (i > 0 ? GAP_PX : 0) + w;
        if (next <= DROPDOWN_AVAILABLE_WIDTH_PX) return { rowWidth: next, widestRow: wr };
        return { rowWidth: w, widestRow: Math.max(wr, rw) };
      },
      { rowWidth: 0, widestRow: 0 },
    );
    return Math.min(Math.max(widestRow, rowWidth) + DROPDOWN_PADDING_PX, DROPDOWN_MAX_WIDTH_PX);
  }, [tagWidths, visibleCount]);

  const hasOverflow = !isFullList && visibleCount < allTags.length;
  const hiddenCount = allTags.length - visibleCount;
  const firstTagTruncated = hasOverflow
    && visibleCount === 1
    && tagWidths.length > 0
    && tagWidths[0] > containerWidth - GAP_PX - OVERFLOW_TAG_MIN_WIDTH;

  const handleOpen = useCallback((e: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget as HTMLButtonElement);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      setAnchorEl(e.currentTarget);
    } else if (e.key === 'Escape') {
      setAnchorEl(null);
    }
  }, []);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const renderTag = (tag: typeof allTags[number], truncated?: boolean) => {
    if (tag.type === 'role') {
      return <ServiceRoleTag key={tag.id} role={tag.role} />;
    }
    return (
      <Tag
        key={tag.id}
        variant="outlined"
        className={truncated ? classes.truncatedTag : undefined}
      >
        {tag.name}
      </Tag>
    );
  };

  return (
    <div
      ref={containerRef}
      className={clsx(classes.root, className)}
      role="presentation"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div ref={measureRef} className={classes.measureLayer}>
        {allTags.map((tag) => renderTag(tag))}
      </div>

      {allTags.slice(0, visibleCount).map((tag, i) => renderTag(tag, i === 0 && firstTagTruncated))}

      {hasOverflow && (
        <button
          type="button"
          className={classes.overflowTrigger}
          onClick={handleOpen}
          onKeyDown={handleKeyDown}
          aria-label={t('tagsContainer.showMoreTags', { count: hiddenCount })}
        >
          <Tag className={classes.additionalTagsCounter} variant="outlined" forcePressed={Boolean(anchorEl)}>
            {`+${hiddenCount}`}
          </Tag>
        </button>
      )}

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          className: classes.dropdownPaper,
          elevation: 0,
          style: { maxWidth: dropdownMaxWidth },
        }}
      >
        {allTags.slice(visibleCount).map((tag) => renderTag(tag))}
      </Popover>
    </div>
  );
}
