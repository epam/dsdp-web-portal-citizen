import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import {
  initializePreviewMode,
  isPreviewModeRequested,
} from './utils/previewMode';
import { installPreviewNavigationGuard } from './utils/previewNavigationGuard';

global.APPLICATION_THEME = undefined as unknown as ApplicationTheme;

const { siteKey } = SETTINGS_VARIABLES;
if (siteKey) {
  const captchaScript = document.createElement('script');
  captchaScript.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
  document.head.appendChild(captchaScript);
}

if (isPreviewModeRequested()) {
  initializePreviewMode();
  installPreviewNavigationGuard();
}

const renderReact = () => {
  ReactDOM.render(
    <App />,
    document.getElementById('root'),
  );
};

if (!REGISTRY_ENVIRONMENT_VARIABLES.theme) {
  renderReact();
} else {
  const themeScript = document.createElement('script');
  const themeName = REGISTRY_ENVIRONMENT_VARIABLES.theme;
  const baseUrl = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL;
  themeScript.setAttribute('src', `${baseUrl}/themes/${themeName}/${themeName}.js`);
  themeScript.async = false;

  document.head.append(themeScript);

  themeScript.onload = renderReact;
  themeScript.onerror = renderReact;
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
