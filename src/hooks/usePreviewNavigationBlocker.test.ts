import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { renderHook } from '@testing-library/react-hooks';
import { useBlocker } from 'react-router';
import { isPreviewEnabled } from 'utils/previewMode';
import usePreviewNavigationBlocker from './usePreviewNavigationBlocker';

vi.mock('react-router', () => ({
  useBlocker: vi.fn(),
}));

vi.mock('utils/previewMode', () => ({
  isPreviewEnabled: vi.fn(() => false),
}));

const useBlockerMock = vi.mocked(useBlocker);
const isPreviewEnabledMock = vi.mocked(isPreviewEnabled);

describe('usePreviewNavigationBlocker', () => {
  beforeEach(() => {
    useBlockerMock.mockReset();
    isPreviewEnabledMock.mockReset();
    isPreviewEnabledMock.mockReturnValue(false);
  });

  it('passes a predicate to useBlocker that reflects preview mode', () => {
    useBlockerMock.mockReturnValue({ state: 'unblocked' } as never);

    renderHook(() => usePreviewNavigationBlocker());

    const predicate = useBlockerMock.mock.calls[0][0] as () => boolean;
    expect(predicate()).toBe(false);

    isPreviewEnabledMock.mockReturnValue(true);
    expect(predicate()).toBe(true);
  });

  it('resets the blocker immediately when a navigation gets blocked', () => {
    const reset = vi.fn();
    useBlockerMock.mockReturnValue({ state: 'blocked', reset } as never);

    renderHook(() => usePreviewNavigationBlocker());

    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('does not call reset when no navigation is blocked', () => {
    const reset = vi.fn();
    useBlockerMock.mockReturnValue({ state: 'unblocked', reset } as never);

    renderHook(() => usePreviewNavigationBlocker());

    expect(reset).not.toHaveBeenCalled();
  });
});
