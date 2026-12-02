import React from 'react';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@material-ui/core/styles';
import { CssBaseline } from '@material-ui/core';
import { Helmet } from 'react-helmet';
import ErrorBoundary from 'components/ErrorBoundary';
import '#web-components/styles/index';
import './App.scss';
import 'formiojs/dist/formio.full.css';

import { useTranslation } from 'react-i18next';
import Routes from './routes/Routes';
import { store } from './store/store';
import createTheme from './styles/theme';

const App: React.FC = () => {
  const { t } = useTranslation('text', { keyPrefix: 'metaTags' });
  return (
    <>
      <Helmet>
        <title>{t('title')}</title>
        <meta name="description" content={t('description')} />
      </Helmet>
      <ThemeProvider theme={createTheme()}>
        <CssBaseline />
        <ErrorBoundary>
          <Provider store={store}>
            <Routes />
          </Provider>
        </ErrorBoundary>
      </ThemeProvider>
    </>
  );
};
export default App;
