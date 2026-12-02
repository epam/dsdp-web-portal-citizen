import { describe, it, expect } from 'vitest';
import reducer, {
  getSettingsSuccess,
  getSettingsClean,
  validateChannelClean,
  verifyChannelSuccess,
  SettingsState,
} from '../slice';

describe('settings slice', () => {
  const initialState: SettingsState = {
    settings: null,
    timeout: 0,
  };

  it('handles getSettingsSuccess', () => {
    const settings = { channels: [] } as any;
    const state = reducer(initialState, getSettingsSuccess(settings));
    expect(state.settings).toEqual(settings);
  });

  it('handles getSettingsClean', () => {
    const stateWithSettings = { ...initialState, settings: { channels: [] } as any };
    const state = reducer(stateWithSettings, getSettingsClean());
    expect(state.settings).toBeNull();
  });

  it('handles validateChannelClean', () => {
    const state = reducer(initialState, validateChannelClean());
    expect(state).toBeDefined();
  });

  it('handles verifyChannelSuccess', () => {
    const state = reducer(initialState, verifyChannelSuccess({ expirationTime: 300 }));
    expect(state.timeout).toBe(300);
  });
});
