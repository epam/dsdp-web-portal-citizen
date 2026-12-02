import {
  describe, it, expect, afterEach,
} from 'vitest';
import { getAiChatMode } from '../aiChatMode';

const environment = { ...ENVIRONMENT_VARIABLES };

describe('getAiChatMode', () => {
  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = { ...environment };
  });

  it('is single without the aiChatMode key', () => {
    expect(getAiChatMode()).toBe('single');
  });

  it('reads the mode from environment.js', () => {
    global.ENVIRONMENT_VARIABLES = { ...environment, aiChatMode: 'conversation' };
    expect(getAiChatMode()).toBe('conversation');

    global.ENVIRONMENT_VARIABLES = { ...environment, aiChatMode: 'single' };
    expect(getAiChatMode()).toBe('single');
  });

  it('falls back to single for an unknown value', () => {
    global.ENVIRONMENT_VARIABLES = { ...environment, aiChatMode: 'chatty' as never };
    expect(getAiChatMode()).toBe('single');
  });
});
