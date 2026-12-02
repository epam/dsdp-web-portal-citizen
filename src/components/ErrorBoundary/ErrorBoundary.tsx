import React from 'react';
import { WithTranslation } from 'react-i18next';
import ErrorPage from 'pages/PublicError';

type ErrorBoundaryProps = WithTranslation & {
  children: React.ReactNode;
};

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps> {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    const { hasError } = this.state;
    const { children } = this.props;
    if (hasError) {
      return (
        <ErrorPage />
      );
    }
    return children;
  }
}
