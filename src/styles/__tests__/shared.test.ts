import { describe, it, expect } from 'vitest';
import { Theme } from '@material-ui/core';
import { aiChatFullScreenMedia, aiChatLauncherBottom } from '../shared';

describe('shared styles', () => {
  it('aiChatLauncherBottom lets pages lift the launcher above their own fixed elements', () => {
    const spacing = ((step: number) => step * 6) as Theme['spacing'];

    expect(aiChatLauncherBottom({ spacing }))
      .toBe('calc(var(--ai-launcher-offset, 24px) + env(safe-area-inset-bottom, 0px))');
  });

  it('aiChatFullScreenMedia covers narrow and short viewports', () => {
    const breakpoints = { down: (key: string) => `@media (max-width:${key})` } as unknown as Theme['breakpoints'];

    expect(aiChatFullScreenMedia({ breakpoints })).toBe('@media (max-width:tabletS), (max-height: 599.95px)');
  });
});
