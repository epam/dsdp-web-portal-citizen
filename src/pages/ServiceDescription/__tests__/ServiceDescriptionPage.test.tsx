import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { getServiceByIdRequest, selectCurrentService, selectCurrentServiceLoading } from 'store/cmsContent';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ServiceDescription from '../ServiceDescription';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return { ...actual, useDispatch: vi.fn(), useSelector: vi.fn() };
});

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(() => vi.fn()),
    useLocation: vi.fn(() => ({ pathname: '/' })),
    useMatch: vi.fn(),
    Link: ({ children, to }: any) => <a href={to}>{children}</a>,
  };
});

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: any) => <div data-xpath="public-layout">{children}</div>,
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, title, isLoading }: any) => (
    <div data-xpath="standard-layout">
      <h1>{title}</h1>
      {isLoading && <span>Loading...</span>}
      {children}
    </div>
  ),
}));

vi.mock('../components', () => ({
  ServiceHeader: ({ serviceDescription }: any) => (
    <div data-xpath="service-header">{serviceDescription?.title}</div>
  ),
  ServiceExplained: () => <div data-xpath="service-explained" />,
  ApplicationProcessSection: () => <div data-xpath="application-process" />,
  FaqSection: () => <div data-xpath="faq-section" />,
  StarIconItemsSection: () => <div data-xpath="benefits-section" />,
  WhoCanUseSection: () => <div data-xpath="who-can-use" />,
  RequirementsSection: () => <div data-xpath="requirements" />,
  LegalBasisSection: () => <div data-xpath="legal-basis" />,
  FeedbackSection: () => <div data-xpath="feedback-section" />,
  ServiceSidebar: ({ onApplyClick }: any) => (
    <div data-xpath="service-sidebar">
      <button type="button" onClick={onApplyClick}>Apply now</button>
    </div>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

const mockService = {
  id: 1,
  documentId: 'svc-1',
  title: 'My Service',
  description: 'Desc',
  intro: 'Intro',
  serviceKey: 'my-service-key',
  applyButton: {
    id: 1,
    label: 'Apply Now',
    externalUrl: 'http://external.example.com/apply',
  },
  createdAt: '2024-01-01',
  updatedAt: '2024-06-01',
  publishedAt: '2024-01-01',
  locale: 'en',
  icon: null,
  categories: [],
  businessEvents: [],
  providers: [],
  serviceExplanation: { id: 1, title: 'Overview', description: 'Details' },
  applicationProcess: {
    id: 2,
    title: '',
    description: '',
    steps: [{ id: 1, title: 'Step', details: null }],
  },
  faq: {
    id: 3, title: 'FAQ', description: null, questions: [{ id: 1, title: 'Q', description: 'A' }],
  },
  benefitsSection: null,
  whoCanUse: null,
  requirements: null,
  legalBasis: null,
  feedbackSection: null,
  cost: null,
  processingTime: null,
  helpdesk: null,
};

describe('ServiceDescriptionPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useParams as any).mockReturnValue({ serviceId: 's1' });
    (global as any).ENVIRONMENT_VARIABLES = { apiUrl: 'http://localhost:8080' };
  });

  it('dispatches getServiceByIdRequest on mount', () => {
    (useSelector as any).mockReturnValue(null);
    render(<ServiceDescription />);
    expect(dispatchMock).toHaveBeenCalledWith(getServiceByIdRequest('s1'));
  });

  it('renders service title when loaded', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCurrentService) return mockService;
      if (selector === selectCurrentServiceLoading) return false;
      return null;
    });
    render(<ServiceDescription />);
    expect(screen.getByTestId('service-header')).toHaveTextContent('My Service');
  });

  it('opens external URL in a new tab on apply click when externalUrl exists', () => {
    const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCurrentService) return mockService;
      if (selector === selectCurrentServiceLoading) return false;
      return null;
    });
    render(<ServiceDescription />);
    fireEvent.click(screen.getByText('Apply now'));
    expect(windowOpenSpy).toHaveBeenCalledWith(
      'http://external.example.com/apply',
      '_blank',
      'noopener,noreferrer',
    );
    windowOpenSpy.mockRestore();
  });

  it('falls back to serviceKey when externalUrl is null', () => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: 'http://localhost/initial', origin: 'http://localhost' },
    });
    const serviceWithoutExternalUrl = {
      ...mockService,
      applyButton: {
        id: 1,
        label: 'Apply Now',
        externalUrl: null,
      },
    };
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCurrentService) return serviceWithoutExternalUrl;
      if (selector === selectCurrentServiceLoading) return false;
      return null;
    });
    render(<ServiceDescription />);
    fireEvent.click(screen.getByText('Apply now'));
    expect(window.location.href).toBe('http://localhost:8080/process-list/my-service-key/start-form');
  });

  it('falls back to serviceKey when applyButton is null', () => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: 'http://localhost/initial', origin: 'http://localhost' },
    });
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCurrentService) return { ...mockService, applyButton: null };
      if (selector === selectCurrentServiceLoading) return false;
      return null;
    });
    render(<ServiceDescription />);
    fireEvent.click(screen.getByText('Apply now'));
    expect(window.location.href).toBe('http://localhost:8080/process-list/my-service-key/start-form');
  });

  it('does not navigate when both applyButton and serviceKey are null', () => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: 'http://localhost/initial', origin: 'http://localhost' },
    });
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCurrentService) return { ...mockService, applyButton: null, serviceKey: null };
      if (selector === selectCurrentServiceLoading) return false;
      return null;
    });
    render(<ServiceDescription />);
    fireEvent.click(screen.getByText('Apply now'));
    expect(window.location.href).toBe('http://localhost/initial');
  });
});
