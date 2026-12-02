import { createMuiTheme } from '#web-components/exports/theme';
import { ThemeColors, ThemeFlags, ThemeSizes } from '#web-components/types/theme';
import createBreakpoints from '#web-components/styles/createBreakpoints';
import {
  DRDPLight as defaultTheme,
} from '#web-components/styles';

export default () => {
  const theme = (APPLICATION_THEME as typeof defaultTheme) || defaultTheme;
  // Fonts must come from the theme actually in use: if the registry theme failed to load, fall back to the default one
  const themeName = (APPLICATION_THEME && REGISTRY_ENVIRONMENT_VARIABLES.theme) || 'DRDPLight';
  const baseUrl = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL;
  const themeUrl = `${baseUrl}/themes/${themeName}`;
  const breakpoints = createBreakpoints({
    values: {
      xs: 0,
      mobile: 320,
      tabletS: 632,
      tabletL: 960,
      desktopS: 1260,
      desktopL: 1548,
      desktopMax: 1842,
    },
  });
  return createMuiTheme({
    typography: theme.typography,
    spacing: theme.spacing || 6,
    spacing2: theme.spacing2,
    breakpoints,
    palette: {
      background: {
        default: theme.colors.layout.backgroundPrimary,
      },
      text: {
        primary: theme.colors.text.primary,
      },
    },
    colors: theme.colors as ThemeColors,
    flags: theme.flags as ThemeFlags,
    borders: theme.borders,
    shadow: theme.shadow,
    sizes: theme.sizes as ThemeSizes,
    overrides: {
      MuiCssBaseline: {
        '@global': {
          '@font-face': [...theme.fonts.map((font) => ({
            fontFamily: font.fontFamily,
            fontStyle: font.fontStyle,
            fontWeight: font.fontWeight,
            src: `url('${themeUrl}/fonts/${font.fontName}') format('${font.fontFormat}')`,
          }))],
          // The reCAPTCHA script (index.tsx) adds its badge to every page, under the AI chat launcher.
          // Hiding it is allowed as long as the form that uses reCAPTCHA shows its notice (see ContactUsForm)
          '.grecaptcha-badge': {
            visibility: 'hidden',
          },
        },
      },
      MuiPaper: {
        elevation4: {
          boxShadow: 'none',
        },
      },
    },
  });
};
