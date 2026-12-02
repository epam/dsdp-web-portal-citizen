import React from 'react';
import {
  Navigate, Outlet,
} from 'react-router';
import { ROUTES } from 'constants/routes';
import useAuthentication from 'hooks/useAuthentication';

interface PrivateRouteProps {
  roles: string[];
  isForbidden?: boolean;
}

const ANY_ROLE_ALLOWED = '*';

const PrivateRoute: React.FC<PrivateRouteProps> = ({ roles, isForbidden }) => {
  const authentication = useAuthentication();
  const isAuthenticated = (): boolean => authentication.authenticated;

  const isAuthorized = (rolesToCheck: string[]): boolean => {
    return rolesToCheck.some((r) => (r === ANY_ROLE_ALLOWED || authentication.hasRealmRole(r)));
  };

  if (isAuthenticated()) {
    if (!isAuthorized(roles) || isForbidden) {
      return <Navigate to={{ pathname: ROUTES.FORBIDDEN }} replace />;
    }
    return <Outlet />;
  }

  return (
    <Navigate to={ROUTES.HOME} replace />
  );
};

export default PrivateRoute;
