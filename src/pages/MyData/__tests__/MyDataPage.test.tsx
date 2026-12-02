import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { render, screen } from '#shared/utils/testUtils';
import {
  getMyDataRequest,
  selectMyData,
  selectMyDataLoading,
} from 'store/cmsContent';
import MyDataPage from '../MyDataPage';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return { ...actual, useDispatch: vi.fn(), useSelector: vi.fn() };
});

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: vi.fn(() => vi.fn()),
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

vi.mock('components/StarIconItemsSection', () => ({
  default: () => <div data-xpath="star-icon-items-section" />,
}));

vi.mock('components/BigTagsSection', () => ({
  default: () => <div data-xpath="big-tags-section" />,
}));

vi.mock('components/FeedbackSection', () => ({
  default: () => <div data-xpath="feedback-section" />,
}));

vi.mock('../components', () => ({
  MyDataSidebar: ({ onViewMyDataClick }: any) => (
    <div data-xpath="my-data-sidebar">
      <button type="button" onClick={onViewMyDataClick}>View My Data</button>
    </div>
  ),
}));

const mockMyData = {
  id: 1,
  documentId: 'my-data',
  title: 'My Data Page',
  description: 'Page description',
  availableInformationSection: {
    id: 1, title: 'Info', description: null, items: [{ id: 1, title: 'T', description: 'D' }],
  },
  dataProviders: {
    id: 1, title: 'Providers', items: [{ id: 1, value: 'Provider A' }],
  },
  feedbackSection: { id: 1, title: 'Feedback', email: 'fb@example.gov' },
  sidebar: { ctaButton: 'View My Data', ctaButtonDescription: 'Desc' },
};

describe('MyDataPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (global as any).ENVIRONMENT_VARIABLES = { apiUrl: 'http://localhost:8080' };
  });

  it('dispatches getMyDataRequest on mount', () => {
    (useSelector as any).mockReturnValue(null);
    render(<MyDataPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getMyDataRequest());
  });

  it('renders title when myData is loaded', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectMyData) return mockMyData;
      if (selector === selectMyDataLoading) return false;
      return null;
    });
    render(<MyDataPage />);
    expect(screen.getByText('My Data Page')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectMyData) return mockMyData;
      if (selector === selectMyDataLoading) return false;
      return null;
    });
    render(<MyDataPage />);
    expect(screen.getByText('Page description')).toBeInTheDocument();
  });

  it('renders content sections when myData is available', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectMyData) return mockMyData;
      if (selector === selectMyDataLoading) return false;
      return null;
    });
    render(<MyDataPage />);
    expect(screen.getByTestId('star-icon-items-section')).toBeInTheDocument();
    expect(screen.getByTestId('big-tags-section')).toBeInTheDocument();
    expect(screen.getByTestId('feedback-section')).toBeInTheDocument();
    expect(screen.getByTestId('my-data-sidebar')).toBeInTheDocument();
  });

  it('does not render sections when myData is null', () => {
    (useSelector as any).mockReturnValue(null);
    render(<MyDataPage />);
    expect(screen.queryByTestId('star-icon-items-section')).toBeNull();
    expect(screen.queryByTestId('my-data-sidebar')).toBeNull();
  });
});
