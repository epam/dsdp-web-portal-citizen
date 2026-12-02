import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useDelayedFlag from '../useDelayedFlag';

describe('useDelayedFlag', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stays off until the value has been true for the delay', () => {
    const { result } = renderHook(() => useDelayedFlag(true, 100));

    expect(result.current).toBe(false);
    act(() => { vi.advanceTimersByTime(99); });
    expect(result.current).toBe(false);
    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe(true);
  });

  it('never turns on when the value drops before the delay', () => {
    const { result, rerender } = renderHook(({ value }) => useDelayedFlag(value, 100), {
      initialProps: { value: true },
    });

    act(() => { vi.advanceTimersByTime(50); });
    rerender({ value: false });
    act(() => { vi.advanceTimersByTime(200); });

    expect(result.current).toBe(false);
  });

  it('turns off immediately when the value becomes false', () => {
    const { result, rerender } = renderHook(({ value }) => useDelayedFlag(value, 100), {
      initialProps: { value: true },
    });

    act(() => { vi.advanceTimersByTime(100); });
    expect(result.current).toBe(true);

    rerender({ value: false });
    expect(result.current).toBe(false);
  });
});
