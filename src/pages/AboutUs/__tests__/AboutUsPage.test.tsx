import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { fireEvent, render, screen } from '#shared/utils/testUtils';
import {
  getAboutUsRequest,
  selectAboutUs,
  selectAboutUsLoading,
} from 'store/cmsContent';
import AboutUsPage from '../AboutUsPage';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return { ...actual, useDispatch: vi.fn(), useSelector: vi.fn() };
});

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(() => navigateMock),
    useLocation: vi.fn(() => ({ pathname: '/' })),
    useMatch: vi.fn(),
    Link: ({ children, to }: any) => <a href={to}>{children}</a>,
  };
});

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: any) => <div data-xpath="public-layout">{children}</div>,
}));

vi.mock('components/EntityBreadcrumbs', () => ({
  default: () => <nav data-xpath="breadcrumbs" />,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: any) => <div data-xpath="markdown">{children}</div>,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({
    login: vi.fn(),
    authenticated: false,
    initialized: true,
  }),
}));

vi.mock('store/asyncAction', async (importOriginal) => {
  const actual = await importOriginal<typeof import('store/asyncAction')>();
  return {
    ...actual,
    selectorAsyncActionCriticalErrors: vi.fn(() => undefined),
  };
});

vi.mock('../components', () => ({
  ScoreItem: ({ score }: any) => <div data-xpath="score-item">{score.value}</div>,
  ValueCard: ({ card }: any) => <div data-xpath="value-card">{card.title}</div>,
  LeaderCard: ({ leader }: any) => <div data-xpath="leader-card">{leader.name}</div>,
  PhaseItem: ({ phase }: any) => <div data-xpath="phase-item">{phase.title}</div>,
}));

const mockAboutUs: any = {
  id: 1,
  documentId: 'about-us',
  title: 'About Our Company',
  description: '# Hero description',
  scoreTitle: 'Our Numbers',
  scoreDescription: 'Numbers that matter',
  scores: [
    { id: 1, value: '15K+', scoreName: 'Monthly Visits' },
    { id: 2, value: '200+', scoreName: 'Services' },
  ],
  valuesSection: {
    id: 1,
    title: 'What We Stand For',
    hint: 'Values hint',
    valueCards: [
      {
        id: 1,
        title: 'Integrity',
        description: 'We act with integrity',
      },
      {
        id: 2,
        title: 'Innovation',
        description: 'We embrace innovation',
      },
    ],
  },
  ctaSection: {
    id: 1,
    title: 'Ready to start?',
    button: { label: 'Contact us now', link: '/contact-us', isExternal: false },
  },
  informationSection: {
    id: 1,
    title: 'Our Mission',
    description: 'Mission description',
    image: { url: '/mission.png', alternativeText: 'Mission image' },
  },
  phasesSection: {
    id: 1,
    title: 'Seven Phases',
    description: 'Phases description',
    hint: 'Phases hint',
    phases: [
      { id: 1, title: 'Prepare', text: 'Framing' },
      { id: 2, title: 'Discovery', text: 'Exploration' },
    ],
  },
  leadershipSection: {
    id: 1,
    title: 'Leadership',
    previousLabel: 'Previous leaders',
    nextLabel: 'Next leaders',
    leaders: [
      {
        id: 1, name: 'First Leader', role: 'VP', photo: null,
      },
      {
        id: 2, name: 'Second Leader', role: 'Director', photo: null,
      },
    ],
  },
};

const mockStore = (aboutUs: unknown) => {
  (useSelector as any).mockImplementation((selector: any) => {
    if (selector === selectAboutUs) return aboutUs;
    if (selector === selectAboutUsLoading) return false;
    return null;
  });
};

describe('AboutUsPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (global as any).ENVIRONMENT_VARIABLES = { apiUrl: 'http://localhost:8080' };
  });

  it('dispatches getAboutUsRequest on mount', () => {
    (useSelector as any).mockReturnValue(null);
    render(<AboutUsPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getAboutUsRequest());
  });

  it('renders breadcrumbs', () => {
    (useSelector as any).mockReturnValue(null);
    render(<AboutUsPage />);
    expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
  });

  it('renders title and description as markdown', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    const markdownBlocks = screen.getAllByTestId('markdown');
    expect(markdownBlocks[0]).toHaveTextContent('About Our Company');
    expect(markdownBlocks[1]).toHaveTextContent('# Hero description');
  });

  it('renders score items when scores are provided', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    const scoreItems = screen.getAllByTestId('score-item');
    expect(scoreItems).toHaveLength(2);
    expect(scoreItems[0]).toHaveTextContent('15K+');
    expect(scoreItems[1]).toHaveTextContent('200+');
  });

  it('renders values section title', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('What We Stand For')).toBeInTheDocument();
  });

  it('renders value cards when valuesSection is provided', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    const valueCards = screen.getAllByTestId('value-card');
    expect(valueCards).toHaveLength(2);
    expect(valueCards[0]).toHaveTextContent('Integrity');
    expect(valueCards[1]).toHaveTextContent('Innovation');
  });

  it('renders score title and description', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('Our Numbers')).toBeInTheDocument();
    expect(screen.getByText('Numbers that matter')).toBeInTheDocument();
  });

  it('renders information section with image', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('Our Mission')).toBeInTheDocument();
    expect(screen.getByText('Mission description')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Mission image' })).toBeInTheDocument();
  });

  it('renders phases section with a phase item per phase and hint', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('Seven Phases')).toBeInTheDocument();
    expect(screen.getByText('Phases hint')).toBeInTheDocument();
    // desktop and mobile layouts both render the phases
    expect(screen.getAllByTestId('phase-item')).toHaveLength(4);
  });

  it('renders the values hint', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('Values hint')).toBeInTheDocument();
  });

  it('renders leadership section with a card per leader', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('Leadership')).toBeInTheDocument();
    const leaderCards = screen.getAllByTestId('leader-card');
    expect(leaderCards).toHaveLength(2);
    expect(leaderCards[0]).toHaveTextContent('First Leader');
    expect(leaderCards[1]).toHaveTextContent('Second Leader');
  });

  it('hides the carousel controls when the leaders fit without scrolling', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.queryByLabelText('Previous leaders')).toBeNull();
    expect(screen.queryByLabelText('Next leaders')).toBeNull();
  });

  describe('when the leaders overflow the carousel', () => {
    const originalScrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth');
    const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    const scrollByMock = vi.fn();

    beforeEach(() => {
      Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, value: 1000 });
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 500 });
      HTMLElement.prototype.scrollBy = scrollByMock;
    });

    afterEach(() => {
      if (originalScrollWidth) Object.defineProperty(HTMLElement.prototype, 'scrollWidth', originalScrollWidth);
      if (originalClientWidth) Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalClientWidth);
    });

    it('enables only the next button at the start and scrolls forward on click', () => {
      mockStore(mockAboutUs);
      render(<AboutUsPage />);
      const prev = screen.getByLabelText('Previous leaders');
      const next = screen.getByLabelText('Next leaders');
      expect(prev).toBeDisabled();
      expect(next).toBeEnabled();
      fireEvent.click(next);
      expect(scrollByMock).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
    });
  });

  it('renders the call to action from the CMS and opens its link on click', () => {
    mockStore(mockAboutUs);
    render(<AboutUsPage />);
    expect(screen.getByText('Ready to start?')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Contact us now'));
    expect(navigateMock).toHaveBeenCalledWith('/contact-us');
  });

  it('does not render the call to action when the CMS has none', () => {
    mockStore({ ...mockAboutUs, ctaSection: null });
    render(<AboutUsPage />);
    expect(screen.queryByText('Ready to start?')).toBeNull();
  });

  it('does not render new sections when they are absent', () => {
    mockStore({
      ...mockAboutUs,
      informationSection: null,
      phasesSection: null,
      leadershipSection: null,
    });
    render(<AboutUsPage />);
    expect(screen.queryByTestId('phase-item')).toBeNull();
    expect(screen.queryByTestId('leader-card')).toBeNull();
    expect(screen.queryByText('Our Mission')).toBeNull();
  });

  it('does not render optional sections when aboutUs is null', () => {
    (useSelector as any).mockReturnValue(null);
    render(<AboutUsPage />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByTestId('markdown')).toBeNull();
    expect(screen.queryByTestId('score-item')).toBeNull();
    expect(screen.queryByTestId('value-card')).toBeNull();
  });

  it('does not render scores when scores array is empty', () => {
    mockStore({ ...mockAboutUs, scores: [] });
    render(<AboutUsPage />);
    expect(screen.queryByTestId('score-item')).toBeNull();
  });

  it('does not render values section when valuesSection is absent', () => {
    mockStore({ ...mockAboutUs, valuesSection: null });
    render(<AboutUsPage />);
    expect(screen.queryByTestId('value-card')).toBeNull();
  });
});
