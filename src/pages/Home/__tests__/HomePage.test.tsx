import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import * as cmsContentActions from 'store/cmsContent';
import { selectPublicPageBlocks } from 'store/cmsContent/selectors';
import useAuthentication from 'hooks/useAuthentication';
import { portalRender, screen } from '#shared/utils/testUtils';
import HomePage from '../HomePage';

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

vi.mock('../components/HeroBlock', () => ({
  default: ({ block }: any) => (
    <div data-xpath="hero-block">
      <h1>{block.title}</h1>
    </div>
  ),
}));

vi.mock('../components/DemoStepsBlock', () => ({
  default: ({ block }: any) => (block.steps.length
    ? <div data-xpath="demo-steps"><h3>{block.header.title}</h3></div>
    : null),
}));

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: any) => <div data-xpath="public-layout">{children}</div>,
}));

vi.mock('react-i18next', async (importOriginal) => {
  const i18nReact: typeof import('react-i18next') = await importOriginal();
  const t = (str: string) => str;
  return {
    ...i18nReact,
    useTranslation: () => ({
      t,
      i18n: {
        getResourceBundle: vi.fn(() => ({})),
        getFixedT: vi.fn(() => t),
        language: 'en',
        options: { nsSeparator: ':' },
        t,
      },
    }),
  };
});

vi.mock('store/asyncAction', () => ({
  selectorAsyncActionCriticalErrors: vi.fn(() => undefined),
}));

vi.mock('store/cmsContent/selectors', () => ({
  selectPublicPageBlocks: vi.fn(() => [
    {
      __component: 'blocks.hero',
      id: 1,
      title: 'Welcome Hero',
      description: 'Hero Desc',
      backgroundImage: { url: '/hero.jpg', alt: null },
    },
    {
      __component: 'blocks.demo-steps',
      id: 3,
      header: { id: 11, title: 'Demo Steps Title' },
      steps: [{ id: 1, title: 'Step 1' }],
    },
  ]),
  selectPublicPageIsLoading: vi.fn(() => false),
}));

describe('HomePage', () => {
  const mockAuthState = {
    authenticated: false,
    login: vi.fn(),
    logout: vi.fn(),
    clear: vi.fn(),
    initialized: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuthentication as any).mockReturnValue(mockAuthState);
  });

  it('renders correctly for unauthenticated user', () => {
    portalRender(<HomePage />);

    expect(screen.getByText('Welcome Hero')).toBeInTheDocument();
    expect(screen.getByText('Demo Steps Title')).toBeInTheDocument();
  });

  it('hides the demo steps section when it has no steps', () => {
    vi.mocked(selectPublicPageBlocks).mockReturnValueOnce([
      {
        __component: 'blocks.hero',
        id: 1,
        title: 'Welcome Hero',
        description: 'Hero Desc',
        backgroundImage: { url: '/hero.jpg', alt: null },
      },
      {
        __component: 'blocks.demo-steps', id: 3, header: { id: 11, title: 'Demo Steps Title' }, steps: [],
      },
    ] as any);

    portalRender(<HomePage />);

    expect(screen.getByText('Welcome Hero')).toBeInTheDocument();
    expect(screen.queryByText('Demo Steps Title')).not.toBeInTheDocument();
  });

  it('skips block types the portal does not support', () => {
    vi.mocked(selectPublicPageBlocks).mockReturnValueOnce([
      { __component: 'blocks.unknown', id: 2, title: 'Unknown Title' },
      {
        __component: 'blocks.demo-steps',
        id: 3,
        header: { id: 11, title: 'Demo Steps Title' },
        steps: [{ id: 1, title: 'Step 1' }],
      },
    ] as any);

    portalRender(<HomePage />);

    expect(screen.queryByText('Unknown Title')).not.toBeInTheDocument();
    expect(screen.getByText('Demo Steps Title')).toBeInTheDocument();
  });

  it('dispatches getPublicPageRequest on mount', () => {
    const dispatchMock = vi.fn();
    portalRender(<HomePage />, { dispatchMock });

    expect(dispatchMock).toHaveBeenCalledWith(cmsContentActions.getPublicPageRequest());
  });

  it('clears authentication if apiStatus is 401', () => {
    const clearMock = vi.fn();
    (useAuthentication as any).mockReturnValue({ ...mockAuthState, authenticated: true, clear: clearMock });

    portalRender(<HomePage />, {
      locationSettings: { state: { apiStatus: 401 } },
    });

    expect(clearMock).toHaveBeenCalled();
  });

  it('logs out if logout query param is present and authenticated', () => {
    const logoutMock = vi.fn();
    (useAuthentication as any).mockReturnValue({ ...mockAuthState, authenticated: true, logout: logoutMock });

    portalRender(<HomePage />, {
      locationSettings: { search: '?logout' },
    });

    expect(logoutMock).toHaveBeenCalled();
  });
});
