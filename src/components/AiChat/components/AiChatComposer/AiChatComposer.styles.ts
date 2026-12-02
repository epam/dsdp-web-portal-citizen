import { createStyles, Theme } from '@material-ui/core';

const GRADIENT_FRAME_WIDTH = 2;
const SEND_BUTTON_SPACING = 7;
// Figma buttons carry a 2px stroke in every type, so Send and Stop stay the same size
const STROKE_WIDTH = 2;

export const INPUT_MAX_HEIGHT_SPACING = 20;

const styles = ({
  colors, borders, spacing, typography,
}: Theme) => {
  // A single line of text is as tall as the send button, so the text lines up with the icon
  const inputPaddingY = (
    spacing(SEND_BUTTON_SPACING) - Number.parseInt(String(typography.textSmall.lineHeight), 10)
  ) / 2;
  const { primary, secondary } = colors.controls.button;
  // Shared IconButton paints its icon via `path { fill }`, so icon colours are set the same way
  const iconFill = (fill: string) => ({ '& path': { fill } });
  // Figma `button` Secondary: a 2px gradient stroke. The fill sits on the padding box over the gradient
  // drawn on the border box, so the fill colour has to be opaque (the input background when "transparent")
  const gradientStroke = (fill: string) => ({
    background: `linear-gradient(${fill}, ${fill}) padding-box, ${secondary.gradient} border-box`,
  });

  return createStyles({
    root: {
      display: 'flex',
      flexDirection: 'column',
      gap: spacing(1),
      padding: spacing(2, 2.5, 2.5),
    },
    field: {
      padding: GRADIENT_FRAME_WIDTH,
      borderRadius: borders.radius4,
      background: colors.gradients.borderAccent,
      '&:focus-within': {
        boxShadow: `0 0 0 3px ${colors.base.blueTransparent400}`,
      },
    },
    fieldInner: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: spacing(1.5),
      padding: spacing(1, 1, 1, 2.5),
      borderRadius: borders.radius4 - GRADIENT_FRAME_WIDTH,
      background: colors.additional.blue100,
    },
    input: {
      ...typography.textSmall,
      flex: 1,
      minWidth: 0,
      maxHeight: spacing(INPUT_MAX_HEIGHT_SPACING),
      padding: `${inputPaddingY}px 0`,
      border: 0,
      outline: 'none',
      resize: 'none',
      background: 'transparent',
      color: colors.text.primary,
      '&::placeholder': {
        color: colors.text.subtle,
        opacity: 1,
      },
      '&:disabled': {
        cursor: 'not-allowed',
      },
    },
    // Send follows the Figma `button` Primary states, Stop the Secondary ones
    sendButton: {
      ...iconFill(primary.enabled.icon),
      flex: 'none',
      width: spacing(SEND_BUTTON_SPACING),
      height: spacing(SEND_BUTTON_SPACING),
      margin: 0,
      border: `${STROKE_WIDTH}px solid transparent`,
      borderRadius: borders.radius4,
      background: primary.enabled.fill,
      transition: 'background-color 150ms ease-in',
      '&:hover': {
        ...iconFill(primary.hovered.icon),
        background: primary.hovered.fill,
      },
      '&:active': {
        ...iconFill(primary.pressed.icon),
        background: primary.pressed.fill,
      },
      '&:focus-visible': {
        outline: `2px solid ${colors.text.primary}`,
        outlineOffset: 2,
      },
    },
    sendButtonDisabled: {
      // Doubled class: MUI's `.MuiIconButton-root.Mui-disabled` would reset the fill to transparent
      '&&': {
        ...iconFill(primary.disabled.icon),
        background: primary.disabled.fill,
      },
    },
    stopButton: {
      ...iconFill(secondary.enabled.icon),
      ...gradientStroke(colors.additional.blue100),
      '&:hover': {
        ...iconFill(secondary.hovered.icon),
        ...gradientStroke(secondary.hovered.fill),
      },
      '&:active': {
        ...iconFill(secondary.pressed.icon),
        ...gradientStroke(secondary.pressed.fill),
      },
    },
    hint: {
      textAlign: 'center',
    },
  });
};

export default styles;
