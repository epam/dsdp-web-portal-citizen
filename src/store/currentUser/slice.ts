import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CurrentUser, LoginOptions } from 'types/user';
import { ErrorInfo } from '#shared/types/common';

const ACTION_PREFIX = 'currentUser';

export interface CurrentUserState {
  info: CurrentUser | null,
  initialized: boolean,
  authenticated: boolean,
  beenAuthenticated: boolean,
  avatar: string | null,
}

const initialState: CurrentUserState = {
  info: null,
  initialized: false,
  authenticated: false,
  beenAuthenticated: false,
  avatar: null,
};

export const clearInfo = createAction(`${ACTION_PREFIX}/clearInfo`);
export const getInfoRequest = createAction(`${ACTION_PREFIX}/getInfoRequest`);
export const getInfoError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getInfoError`);

export const loginRequest = createAction<LoginOptions>(`${ACTION_PREFIX}/loginRequest`);
export const loginError = createAction<ErrorInfo>(`${ACTION_PREFIX}/loginError`);

export const getAvatarRequest = createAction(`${ACTION_PREFIX}/getAvatarRequest`);
export const getAvatarError = createAction(`${ACTION_PREFIX}/getAvatarError`);

const CurrentUserSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getInfoSuccess(state, action: PayloadAction<CurrentUser>) {
      return {
        ...state,
        info: action.payload,
        initialized: true,
        authenticated: true,
        beenAuthenticated: true,
      };
    },
    getAvatarSuccess(state, action: PayloadAction<string>) {
      return {
        ...state,
        avatar: action.payload,
      };
    },
  },
  extraReducers: {
    // getInfoRequest intentionally keeps the current info so that session
    // re-validation (activity ping, bfcache restore) does not flash a logged-out UI
    [getInfoError.type]: (state, action: PayloadAction<ErrorInfo>) => {
      if (action.payload.httpStatus === 401) {
        return {
          ...state,
          info: null,
          authenticated: false,
          initialized: true,
        };
      }
      return {
        ...state,
        initialized: true,
      };
    },
    [clearInfo.type]: (state) => {
      return {
        ...state,
        info: null,
        authenticated: false,
        avatar: null,
      };
    },
    [getAvatarRequest.type]: (state) => {
      return {
        ...state,
        avatar: null,
      };
    },
    [getAvatarError.type]: (state) => state,
  },
});

export default CurrentUserSlice.reducer;

export const { getInfoSuccess, getAvatarSuccess } = CurrentUserSlice.actions;
