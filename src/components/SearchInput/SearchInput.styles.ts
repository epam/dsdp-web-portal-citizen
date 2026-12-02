import { createStyles, Theme } from '@material-ui/core';

type PortalSearchInputStylesProps = {
  disableMaxWidth?: boolean;
  variant?: 'default' | 'hero';
  classes?: unknown;
};

// Pill/tooltip geometry (px) used to align the validation tooltip's first letter
// under the input's first character.
const PILL_PADDING_LEFT_UNITS = 3;
const PILL_FOCUSED_BORDER_WIDTH = 2;
const TOOLTIP_PADDING = 12;
const TOOLTIP_BORDER_WIDTH = 1;
const TOOLTIP_VERTICAL_GAP = 4;

const styles = ({
  spacing,
  colors,
  borders,
  shadow,
}: Theme) => createStyles({
  wrapper: ({ disableMaxWidth }: PortalSearchInputStylesProps) => ({
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: disableMaxWidth ? 'none' : spacing(88),
  }),
  root: ({ variant }: PortalSearchInputStylesProps) => ({
    display: 'flex',
    height: variant === 'hero' ? spacing(10) : spacing(8),
    paddingLeft: spacing(PILL_PADDING_LEFT_UNITS),
    paddingRight: spacing(1),
    alignItems: 'center',
    gap: spacing(2),
    borderRadius: 100,
    border: `1px solid ${colors.additional.royalBlue200}`,
    background: colors.base.white,
    boxSizing: 'border-box',
    transition: 'border-color 0.15s ease-in-out',
    '&:hover': {
      borderColor: colors.additional.royalBlue400,
    },
  }),
  rootFocused: {
    border: `2px solid ${colors.additional.royalBlue500}`,
  },
  searchIcon: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    color: colors.additional.royalBlue500,
  },
  inputField: {
    flex: 1,
    minWidth: 0,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    padding: 0,
    fontSize: 16,
    fontFamily: 'inherit',
    color: colors.text.primary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    '&::placeholder': {
      color: colors.text.subtle,
    },
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing(2),
    flexShrink: 0,
  },
  clearButton: ({ variant }: PortalSearchInputStylesProps) => ({
    flexShrink: 0,
    '&.MuiIconButton-root': {
      padding: 0,
      margin: 0,
      ...(variant === 'hero'
        ? { width: spacing(4), height: spacing(4), padding: 0 }
        : {}),
      '& path': {
        fill: colors.base.jetGrey400,
      },
      '&:hover path': {
        fill: colors.base.jetGrey400,
      },
    },
  }),
  searchButton: ({ variant }: PortalSearchInputStylesProps) => ({
    flexShrink: 0,
    '&.MuiIconButton-root': {
      width: variant === 'hero' ? spacing(8) : spacing(6),
      height: variant === 'hero' ? spacing(8) : spacing(6),
      padding: 0,
      margin: 0,
      borderRadius: '50%',
      background: colors.additional.royalBlue500,
      '& path': {
        fill: colors.icon.reversedPrimary,
      },
      '&:hover': {
        background: colors.additional.royalBlue400,
        '& path': {
          fill: colors.icon.reversedPrimary,
        },
      },
    },
  }),
  validationTooltip: {
    background: colors.base.white,
    color: colors.text.primary,
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: borders.radius1,
    boxShadow: shadow.dropShadow200,
    padding: TOOLTIP_PADDING,
    maxWidth: 'none',
    fontSize: 14,
  },
  validationTooltipPlacement: {
    marginTop: TOOLTIP_VERTICAL_GAP,
    marginLeft: (spacing(PILL_PADDING_LEFT_UNITS) + PILL_FOCUSED_BORDER_WIDTH)
      - (TOOLTIP_PADDING + TOOLTIP_BORDER_WIDTH),
  },
});

export default styles;
