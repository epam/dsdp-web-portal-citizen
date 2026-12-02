import { useMediaQuery, useTheme } from '@material-ui/core';

// Figma Home frames: the CTA buttons are Large on desktop and Medium on tablet and mobile.
// The page switches between its tablet and desktop layouts at tabletL (down() excludes the key: < 960px).
export default function useCtaButtonSize() {
  const { breakpoints } = useTheme();
  return useMediaQuery(breakpoints.down('tabletL')) ? 'medium' : 'large';
}
