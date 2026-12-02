// apiUrl exists here only for local development, in CI environment apiUrl variable should be replaced to empty string
// or to any falsy value

const ENVIRONMENT_VARIABLES = {
  apiUrl: '',
  digitalDocumentsMaxFileSize: '100MB',
  digitalDocumentsMaxTotalFileSize: '100MB',
  emailBlacklist: [],
  language: 'en',
  supportedLanguages: ['en'],
  region: 'global',
};
