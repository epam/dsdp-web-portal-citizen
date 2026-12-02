# Citizen portal
## Available Scripts

In the project directory, you can run:

### `npm run start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm run test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run lint`

Runs the code linting for the app based on `.eslintrc.json` and `.eslintignore`. Also checks for typescript errors.

### `npm run build:prod`, `npm run build:clean`, `npm run test:coverage`

Used in CI. Do not remove.
- `build:prod` and `build:clean` should be no different from `build`.
- `test:coverage` also calculates coverage.

## Local development

- You can also change the API url to be used inside `public/environment.js`. Change `ENVIRONMENT_VARIABLES.apiUrl` there

## CI configuration

### Sonar

You can manage sonar configuration by editing `sonar-project.properties`.

### CI pipes

Steps of all of the pipes are located in this repo. See `stages/`.

### Environment-dependent variables

All of environment-dependent variables should be located inside `public/environment.js.` and `public/registry-environment.js.` files. These files are mounted separately on each env using a config map. The value in this repo is just for local purposes. Their contents are as follows:
- public/environment.js - platform-specific variables
- public/registry-environment.js - registry-specific variables

#### reCAPTCHA `siteKey` for local development and testing

The `siteKey` field in `public/settings.js` is intentionally left empty in the repository. For local development or running test suites that exercise reCAPTCHA, use Google's official test keys documented at https://developers.google.com/recaptcha/docs/faq (search for "test key").

The test site key always passes verification and is safe to use locally:

```js
const SETTINGS_VARIABLES = {
  siteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI', // Google test key — never commit a real key
};
```

Do **not** commit a real production `siteKey` into this file.

