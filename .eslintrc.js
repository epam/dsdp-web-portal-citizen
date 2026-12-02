const { builders } = require('../../eslint-base-config');

const mainConfig = {
  root: true,
  ...builders.base(),
  overrides: [],
  ignorePatterns: [...builders.baseIgnorePatterns()],
};

mainConfig.overrides.push({
  files: ['*.json'],
  ...builders.json(),
});

const reactConfig = builders.reactTypescript({
  baseDir: __dirname,
  importExtensionsExplicit: ['svg', 'png'], // TODO: check styles
});
const reactTestsConfig = {
  files: ['src/**/__tests__/**'],
  ...builders.reactTests(),
};
reactConfig.overrides = [
  reactTestsConfig,
];

reactConfig.rules['import/no-extraneous-dependencies'] = 'off'; // TODO: resolve or off

mainConfig.overrides.push({
  files: ['*.ts', '*.tsx'],
  ...reactConfig,
});

module.exports = mainConfig;
