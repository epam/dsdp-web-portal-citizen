import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { renderHook } from '@testing-library/react-hooks';
import useOpenCmsAction from './useOpenCmsAction';

const navigateMock = vi.fn();

vi.mock('react-router', () => ({
  useNavigate: () => navigateMock,
}));

describe('useOpenCmsAction', () => {
  let windowOpenSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens external links in a new tab with noreferrer', () => {
    const { result } = renderHook(() => useOpenCmsAction());

    result.current({ link: 'https://example.com', isExternal: true });

    expect(windowOpenSpy).toHaveBeenCalledWith('https://example.com', '_blank', 'noreferrer');
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('navigates internally for non-external links', () => {
    const { result } = renderHook(() => useOpenCmsAction());

    result.current({ link: '/about-us', isExternal: false });

    expect(navigateMock).toHaveBeenCalledWith('/about-us');
    expect(windowOpenSpy).not.toHaveBeenCalled();
  });

  it('navigates internally when isExternal is not set', () => {
    const { result } = renderHook(() => useOpenCmsAction());

    result.current({ link: '/news' } as any);

    expect(navigateMock).toHaveBeenCalledWith('/news');
    expect(windowOpenSpy).not.toHaveBeenCalled();
  });

  it('returns a stable callback across rerenders', () => {
    const { result, rerender } = renderHook(() => useOpenCmsAction());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });
});
