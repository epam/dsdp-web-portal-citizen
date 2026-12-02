import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { render, screen, act } from '#shared/utils/testUtils';
import PublicLayoutContext, { DEFAULT_PAGE_LAYOUT } from '../PublicLayoutContext';
import PublicPage from '../PublicPage';

vi.mock('#web-components/components/Loader2', () => ({
  default: ({ show }: { show: boolean }) => (show ? <div data-xpath="component-loader" /> : null),
}));

describe('PublicPage', () => {
  const setPageLayout = vi.fn();
  const contextValue = { setPageLayout };

  const renderPage = (props: React.ComponentProps<typeof PublicPage>) => render(
    <PublicLayoutContext.Provider value={contextValue}>
      <PublicPage {...props} />
    </PublicLayoutContext.Provider>,
  );

  beforeEach(() => {
    vi.useFakeTimers();
    setPageLayout.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children', () => {
    renderPage({ children: 'Content' });

    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('reports its layout props to the layout', () => {
    renderPage({ className: 'custom', fullWidthContent: true });

    expect(setPageLayout).toHaveBeenCalledWith({ className: 'custom', fullWidthContent: true });
  });

  it('resets the layout on unmount', () => {
    const { unmount } = renderPage({});

    unmount();

    expect(setPageLayout).toHaveBeenLastCalledWith(DEFAULT_PAGE_LAYOUT);
  });

  it('renders nothing but still reports the error', () => {
    const error = { message: 'Error Message' } as any;
    renderPage({ error, children: 'Content' });

    expect(screen.queryByText('Content')).not.toBeInTheDocument();
    expect(setPageLayout).toHaveBeenCalledWith(expect.objectContaining({ error }));
  });

  it('shows the loader only after the delay', () => {
    renderPage({ isLoading: true });

    expect(screen.queryByTestId('component-loader')).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(100); });
    expect(screen.getByTestId('component-loader')).toBeInTheDocument();
  });
});
