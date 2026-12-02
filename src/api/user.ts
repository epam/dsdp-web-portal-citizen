import { throwError } from 'rxjs';
import { CurrentUser } from 'types/user';
import { api } from 'api';

const SIMULATE_401 = !!(import.meta.env.VITE_STRAPI_LOCAL);

export const login = () => {
  return api.get$('home');
};

export const getInfo = () => {
  if (SIMULATE_401) {
    return throwError(() => ({ status: 401 }));
  }
  return api.get$<CurrentUser>('api/userinfo');
};

export const getUserPhoto = () => {
  return api.getText$('api/my-data/user-photo');
};
