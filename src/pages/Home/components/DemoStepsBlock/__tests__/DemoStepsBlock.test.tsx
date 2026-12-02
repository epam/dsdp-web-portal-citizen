import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useMediaQuery } from '@material-ui/core';
import { MemoryRouter } from 'react-router';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { DemoStepsBlockData } from 'api/cms';
import DemoStepsBlock from '../DemoStepsBlock';

const openCmsAction = vi.fn();

vi.mock('@material-ui/core', async () => {
  const actual = await vi.importActual('@material-ui/core');
  return {
    ...actual,
    useMediaQuery: vi.fn(),
  };
});

vi.mock('hooks/useOpenCmsAction', () => ({
  default: () => openCmsAction,
}));

vi.mock('../../DemoStepCard', () => ({
  DEMO_STEP_CARD_WIDTH: 300,
  default: ({ step, onClick }: any) => (
    <div
      data-xpath="demo-step-card"
      onClick={onClick}
      onKeyDown={onClick}
      role="button"
      tabIndex={0}
    >
      {step.title}
    </div>
  ),
}));

vi.mock('../../useCardCarouselSlide', () => ({
  default: () => ({ ref: { current: null }, centerSlidePercentage: 80 }),
}));

vi.mock('components/Carousel', () => ({
  default: ({ children }: any) => <div data-xpath="carousel">{children}</div>,
}));

describe('DemoStepsBlock', () => {
  const stepAction = {
    id: 1, label: '', link: '/services/doc1', isExternal: false,
  };
  const mockSteps = [
    {
      id: 1, title: 'Step 1', description: 'Desc 1', action: stepAction,
    },
    {
      id: 2, title: 'Step 2', description: 'Desc 2', action: null,
    },
  ];

  const makeBlock = (overrides: Partial<DemoStepsBlockData> = {}): DemoStepsBlockData => ({
    id: 1,
    __component: 'blocks.demo-steps',
    header: { id: 1 },
    steps: mockSteps,
    ...overrides,
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders desktop layout correctly', () => {
    (useMediaQuery as any).mockReturnValue(false); // isMobile = false
    render(
      <MemoryRouter>
        <DemoStepsBlock block={makeBlock({ header: { id: 1, title: 'Try it' } })} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Try it')).toBeInTheDocument();
    expect(screen.getAllByTestId('demo-step-card')).toHaveLength(2);
    expect(screen.queryByTestId('carousel')).toBeNull();
  });

  it('renders mobile layout with carousel', () => {
    (useMediaQuery as any).mockReturnValue(true); // isMobile = true
    render(
      <MemoryRouter>
        <DemoStepsBlock block={makeBlock()} />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('carousel')).toBeInTheDocument();
    expect(screen.getAllByTestId('demo-step-card')).toHaveLength(2);
  });

  it('opens the step action when a step with a link is clicked', () => {
    (useMediaQuery as any).mockReturnValue(false);
    render(
      <MemoryRouter>
        <DemoStepsBlock block={makeBlock()} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText('Step 1'));
    fireEvent.click(screen.getByText('Step 2'));
    expect(openCmsAction).toHaveBeenCalledTimes(1);
    expect(openCmsAction).toHaveBeenCalledWith(stepAction);
  });

  it('renders the header action link only when it has a link and a label', () => {
    (useMediaQuery as any).mockReturnValue(false);
    const { rerender } = render(
      <MemoryRouter>
        <DemoStepsBlock
          block={makeBlock({ header: { id: 1, action: { id: 1, label: 'See more', action: '/service-catalog' } } })}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'See more' })).toHaveAttribute('href', '/service-catalog');

    rerender(
      <MemoryRouter>
        <DemoStepsBlock block={makeBlock({ header: { id: 1, action: { id: 1, label: 'See more', action: null } } })} />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('renders nothing when there are no steps', () => {
    (useMediaQuery as any).mockReturnValue(false);
    const { container } = render(
      <MemoryRouter>
        <DemoStepsBlock block={makeBlock({ header: { id: 1, title: 'Try it' }, steps: [] })} />
      </MemoryRouter>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
