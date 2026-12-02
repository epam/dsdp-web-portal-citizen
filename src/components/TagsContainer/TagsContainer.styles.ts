import { createStyles, Theme } from '@material-ui/core';

export const GAP_PX = 6; // spacing(1) — matches gap: spacing(1) in CSS
export const OVERFLOW_TAG_MIN_WIDTH = 48;
export const DROPDOWN_MAX_WIDTH_PX = 726; // spacing(121) × 6px base
export const DROPDOWN_PADDING_PX = 24; // padding-left + padding-right: spacing(2) each
export const DROPDOWN_AVAILABLE_WIDTH_PX = DROPDOWN_MAX_WIDTH_PX - DROPDOWN_PADDING_PX;

export default ({
  spacing, shadow, colors, borders,
}: Theme) => createStyles({
  root: ({ isFlexDisabled, isFullList }: { isFlexDisabled?: boolean; isFullList?: boolean }) => ({
    flex: isFlexDisabled ? 'none' : '1 1 auto',
    minWidth: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: isFullList ? 'flex-start' : 'flex-end',
    gap: spacing(1),
    flexWrap: isFullList ? 'wrap' : 'nowrap',
    position: 'relative',
    overflow: 'hidden',
    paddingBlock: 1,
  }),
  measureLayer: {
    position: 'absolute',
    visibility: 'hidden',
    display: 'flex',
    gap: spacing(1),
    pointerEvents: 'none',
    top: 0,
    left: 0,
    whiteSpace: 'nowrap',
  },
  truncatedTag: {
    flex: '1 1 0',
    minWidth: 0,
  },
  overflowTrigger: {
    flexShrink: 0,
    display: 'flex',
    padding: 0,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    '& *': { cursor: 'pointer' },
    '&:focus-visible': { outline: `2px solid ${colors.pageElements.tag?.pressed?.stroke || colors.base.primary}` },
  },
  dropdownPaper: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing(1),
    marginTop: spacing(1),
    padding: spacing(2),
    boxShadow: shadow.dropShadow200,
    borderRadius: borders.radius1,
  },
  additionalTagsCounter: {
    justifyContent: 'center',
  },
});
