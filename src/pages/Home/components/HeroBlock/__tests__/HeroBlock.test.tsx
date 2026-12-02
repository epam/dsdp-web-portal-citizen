import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { MemoryRouter } from 'react-router';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { HeroBlockData } from 'api/cms';
import HeroBlock from '../HeroBlock';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children, className }: any) => <div data-xpath="typography" className={className}>{children}</div>,
}));

describe('HeroBlock', () => {
  const defaultBlock: HeroBlockData = {
    id: 1,
    __component: 'blocks.hero',
    title: 'Hello World',
    description: 'Hero description',
  };

  const renderHeroBlock = (block: Partial<HeroBlockData> = {}) => render(
    <MemoryRouter>
      <HeroBlock block={{ ...defaultBlock, ...block }} />
    </MemoryRouter>,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders title', () => {
    renderHeroBlock();
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('renders description if provided', () => {
    renderHeroBlock();
    expect(screen.getByText(/Hero description/i)).toBeInTheDocument();
  });

  it('does not render description if not provided', () => {
    renderHeroBlock({ description: undefined });
    expect(screen.queryByText(/Hero description/i)).toBeNull();
  });

  it('renders background image if provided', () => {
    const { container } = renderHeroBlock({ backgroundImage: { url: 'https://example.com/hero.png', alt: null } });
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://example.com/hero.png');
  });

  it('does not render CTA button without cta', () => {
    renderHeroBlock();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('navigates to the cta link when internal cta is clicked', () => {
    renderHeroBlock({
      cta: {
        id: 1, label: 'Go', link: '/service-catalog', isExternal: false,
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(mockNavigate).toHaveBeenCalledWith('/service-catalog');
  });

  it('opens the cta link in a new tab when external cta is clicked', () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    renderHeroBlock({
      cta: {
        id: 1, label: 'Go', link: 'https://example.com', isExternal: true,
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(openSpy).toHaveBeenCalledWith('https://example.com', '_blank', 'noreferrer');
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
