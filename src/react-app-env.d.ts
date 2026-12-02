// / <reference types="react-scripts" />

interface EnvironmentVariables {
  apiUrl?: string;
  signWidgetUrl?: string;
  signWidgetHeight?: number;
  emailBlacklist?: Array<string>;
  organizationIdPattern?: string;
  personalIdPattern?: string;
  digitalDocumentsMaxFileSize: string;
  digitalDocumentsMaxTotalFileSize: string;
  language: string;
  supportedLanguages: string[];
  region?: 'global' | 'ua';
  mode?: 'drdp' | 'dsdp';
  aiChatMode?: 'single' | 'conversation';
}

interface RegistryEnvironmentVariables {
  supportEmail: string;
  theme: string;
}

interface RegistrySettings {
  settings: {
    general: {
      title: string,
      titleFull: string,
    },
  },
}

interface ApplicationTheme {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  colors: any;
}

interface SettingsVariables {
  siteKey?: string;
}

// eslint-disable-next-line
declare var ENVIRONMENT_VARIABLES: EnvironmentVariables;
// eslint-disable-next-line
declare var SETTINGS_VARIABLES: SettingsVariables;
// eslint-disable-next-line
declare var REGISTRY_ENVIRONMENT_VARIABLES: RegistryEnvironmentVariables;
// eslint-disable-next-line
declare var REGISTRY_SETTINGS: RegistrySettings;

// eslint-disable-next-line
declare var APPLICATION_THEME: ApplicationTheme;

interface ReCaptchaV3 {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
}
// eslint-disable-next-line
declare var grecaptcha: ReCaptchaV3;
declare module '*.png';
declare module '*.woff2';
declare module '*.svg';
declare module '*.json';

interface ImportMeta {
  readonly env: Record<string, string>;
}
declare module '*.svg?react' {
  const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  export default ReactComponent;
}
