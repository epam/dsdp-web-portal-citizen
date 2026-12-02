import { describe, it, expect } from 'vitest';
import { CurrentUser } from '#shared/types/user';
import CurrentUserReducer, {
  CurrentUserState, getInfoError, getInfoRequest, getInfoSuccess,
} from '../slice';

describe('CurrentUser slice', () => {
  const initialState: CurrentUserState = {
    info: null,
    initialized: false,
    authenticated: false,
    beenAuthenticated: false,
    avatar: null,
  };

  it('getInfoRequest action should keep current info so re-validation does not flash a logged-out UI', () => {
    const authenticatedState: CurrentUserState = {
      info: { name: 'someName' } as CurrentUser,
      initialized: true,
      authenticated: true,
      beenAuthenticated: true,
      avatar: null,
    };
    expect(CurrentUserReducer(authenticatedState, getInfoRequest())).toMatchObject(authenticatedState);
  });

  it('getInfoError action should set initialized to true', () => {
    expect(CurrentUserReducer(initialState, getInfoError({}))).toMatchObject({ ...initialState, initialized: true });
  });

  it('getInfoError action with 401 should clear info and authenticated', () => {
    const authenticatedState: CurrentUserState = {
      info: { name: 'someName' } as CurrentUser,
      initialized: true,
      authenticated: true,
      beenAuthenticated: true,
      avatar: null,
    };
    expect(CurrentUserReducer(authenticatedState, getInfoError({ httpStatus: 401 })))
      .toMatchObject({
        ...authenticatedState, info: null, authenticated: false, initialized: true,
      });
  });

  it('getInfoError action without 401 should keep info and authenticated', () => {
    const authenticatedState: CurrentUserState = {
      info: { name: 'someName' } as CurrentUser,
      initialized: true,
      authenticated: true,
      beenAuthenticated: true,
      avatar: null,
    };
    expect(CurrentUserReducer(authenticatedState, getInfoError({ httpStatus: 500 })))
      .toMatchObject(authenticatedState);
  });

  it('getInfoSuccess action should set initialized and authenticated to true and set info to given value', () => {
    expect(CurrentUserReducer(initialState, getInfoSuccess({ name: 'someName' } as CurrentUser)))
      .toMatchObject({
        ...initialState, info: { name: 'someName' }, initialized: true, authenticated: true, beenAuthenticated: true,
      });
  });
});
