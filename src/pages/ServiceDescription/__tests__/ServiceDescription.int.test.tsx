import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getServiceByIdRequest } from 'store/cmsContent';
import {
  portalRender,
  screen,
  fireEvent,
} from '#shared/utils/testUtils';
import type { DigitalServiceDetails } from 'api/cms';

import ServiceDescription from '../index';

vi.mock('../components', () => ({
  ServiceHeader: ({ serviceDescription }: { serviceDescription: DigitalServiceDetails | null }) => (
    <div data-xpath="service-header">
      {serviceDescription && <span>{serviceDescription.title}</span>}
    </div>
  ),
  ServiceExplained: ({ serviceExplanation }: { serviceExplanation: { title: string } }) => (
    <div data-xpath="service-explained">{serviceExplanation.title}</div>
  ),
  StarIconItemsSection: ({ section }: { section: { title: string } }) => (
    <div data-xpath="benefits-section">{section.title}</div>
  ),
  WhoCanUseSection: () => <div data-xpath="who-can-use" />,
  RequirementsSection: () => <div data-xpath="requirements" />,
  ApplicationProcessSection: ({ title }: { title: string }) => (
    <div data-xpath="application-process">{title}</div>
  ),
  LegalBasisSection: () => <div data-xpath="legal-basis" />,
  FaqSection: ({ faq }: { faq: { title: string } }) => (
    <div data-xpath="faq-section">{faq.title}</div>
  ),
  FeedbackSection: () => <div data-xpath="feedback-section" />,
  ServiceSidebar: ({ onApplyClick }: { onApplyClick: () => void }) => (
    <div data-xpath="service-sidebar">
      <button type="button" onClick={onApplyClick}>Apply now</button>
    </div>
  ),
}));

vi.mock('components/Layouts/Public/PublicPage', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-xpath="public-layout">{children}</div>
  ),
}));

vi.mock('hooks/useAuthentication', () => ({
  default: () => ({ login: vi.fn(), logout: vi.fn(), authenticated: false }),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', options: { nsSeparator: ':' } },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return {
    ...actual,
    useParams: () => ({ serviceId: 'test-service-123' }),
    useLocation: () => ({ pathname: '/services/test-service-123' }),
    useNavigate: () => vi.fn(),
  };
});

const mockServiceDescription: DigitalServiceDetails = {
  id: 1,
  documentId: 'test-service-123',
  title: 'Test Service',
  description: 'Test service description',
  intro: 'Test service intro',
  createdAt: '2023-01-01',
  updatedAt: '2023-01-02',
  publishedAt: '2023-01-03',
  locale: 'en',
  serviceKey: 'test-service-key',
  applyButton: {
    id: 1,
    label: 'Apply Now',
    externalUrl: 'http://external.example.com/apply',
  },
  icon: {
    id: 1,
    documentId: 'icon-123',
    url: '/icon.png',
    alternativeText: 'Service Icon',
  },
  categories: [],
  whoCanUse: null,
  serviceExplanation: {
    id: 1,
    title: 'Service Explanation Title',
    description: 'Service explanation description',
  },
  applicationProcess: {
    id: 2,
    title: 'Application Process Title',
    description: 'Application process description',
    steps: [
      { id: 1, title: 'Step 1', details: '- Point 1' },
    ],
  },
  faq: {
    id: 3,
    title: 'FAQ Title',
    description: null,
    questions: [
      { id: 1, title: 'Question 1', description: 'Answer 1' },
    ],
  },
  benefitsSection: null,
  requirements: null,
  legalBasis: null,
  feedbackSection: null,
  cost: null,
  processingTime: null,
  helpdesk: null,
  provider: null,
};

const createMockState = (
  serviceDescription: DigitalServiceDetails | null = null,
  isLoading = false,
) => getCommonReduxMockState({
  cmsContent: {
    guides: { items: [] },
    services: { items: [] },
    articles: { items: [] },
    articlesPagination: null,
    currentArticle: null,
    currentService: serviceDescription,
    searchResults: null,
    relatedArticles: [],
    globalContentSettings: null,
    socialLinks: null,
    publicPage: null,
    footerData: null,
    serviceCatalog: null,
    businessEvents: [],
    serviceCategories: [],
    serviceProviders: [],
    serviceProvidersPagination: null,
    groupServices: [],
    groupServicesPagination: null,
  },
  asyncAction: {
    asyncActionMap: {
      'cmsContent/getServiceByIdRequest': {
        isLoading,
        isLoaded: !isLoading && serviceDescription !== null,
        error: null,
      },
    },
  },
});

describe('ServiceDescription (integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: 'http://localhost', origin: 'http://localhost' },
    });
    (global as any).ENVIRONMENT_VARIABLES = { apiUrl: 'http://localhost:8080' };
  });

  describe('initial render', () => {
    it('dispatches getServiceByIdRequest on mount', () => {
      const dispatchMock = vi.fn();
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(),
        dispatchMock,
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getServiceByIdRequest.type,
          payload: 'test-service-123',
        }),
      );
    });

    it('renders service header when service data is available', () => {
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(mockServiceDescription),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByTestId('service-header')).toHaveTextContent('Test Service');
    });

    it('renders the intro, and falls back to the card description when there is no intro', () => {
      const { unmount } = portalRender(<ServiceDescription />, {
        preloadedState: createMockState(mockServiceDescription),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByText('Test service intro')).toBeInTheDocument();
      expect(screen.queryByText('Test service description')).not.toBeInTheDocument();
      unmount();

      portalRender(<ServiceDescription />, {
        preloadedState: createMockState({ ...mockServiceDescription, intro: null }),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByText('Test service description')).toBeInTheDocument();
    });

    it('does not render content sections when service data is unavailable', () => {
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(null),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.queryByTestId('service-explained')).not.toBeInTheDocument();
      expect(screen.queryByTestId('application-process')).not.toBeInTheDocument();
      expect(screen.queryByTestId('faq-section')).not.toBeInTheDocument();
    });
  });

  describe('conditional section rendering', () => {
    it('renders present optional sections and hides absent ones', () => {
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(mockServiceDescription),
        locationSettings: { pathname: '/services/test-service-123' },
      });

      expect(screen.getByTestId('service-explained')).toBeInTheDocument();
      expect(screen.getByTestId('application-process')).toBeInTheDocument();
      expect(screen.getByTestId('faq-section')).toBeInTheDocument();
      expect(screen.queryByTestId('benefits-section')).not.toBeInTheDocument();
      expect(screen.queryByTestId('who-can-use')).not.toBeInTheDocument();
      expect(screen.queryByTestId('requirements')).not.toBeInTheDocument();
      expect(screen.queryByTestId('legal-basis')).not.toBeInTheDocument();
      expect(screen.queryByTestId('feedback-section')).not.toBeInTheDocument();
    });

    it('renders requirements only when there are groups', () => {
      const requirements = { id: 1, title: 'What You Need to Prepare', groups: [] };
      const { unmount } = portalRender(<ServiceDescription />, {
        preloadedState: createMockState({ ...mockServiceDescription, requirements }),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.queryByTestId('requirements')).not.toBeInTheDocument();
      unmount();

      portalRender(<ServiceDescription />, {
        preloadedState: createMockState({
          ...mockServiceDescription,
          requirements: { ...requirements, groups: [{ id: 1, title: 'Documents', content: '- Passport' }] },
        }),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByTestId('requirements')).toBeInTheDocument();
    });

    it('renders legal basis when it has a summary', () => {
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState({
          ...mockServiceDescription,
          legalBasis: {
            id: 1, title: 'Terms and Legal Basis', summary: 'Based on the Animal Act.', keyProvisions: null,
          },
        }),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByTestId('legal-basis')).toBeInTheDocument();
    });

    it('renders benefitsSection when items are present', () => {
      const withBenefits = {
        ...mockServiceDescription,
        benefitsSection: {
          id: 10,
          title: 'Benefits',
          description: null,
          items: [{ id: 1, title: 'Benefit A', description: '' }],
        },
      };
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(withBenefits),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByTestId('benefits-section')).toBeInTheDocument();
    });

    it('does not render whoCanUse when both arrays are empty', () => {
      const withEmptyWhoCanUse = {
        ...mockServiceDescription,
        whoCanUse: {
          id: 1,
          title: 'Who can use',
          targetAudienceTitle: null,
          targetAudience: [],
          eligibilityTitle: null,
          eligibilityRequirements: [],
        },
      };
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(withEmptyWhoCanUse),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.queryByTestId('who-can-use')).not.toBeInTheDocument();
    });

    it('renders whoCanUse when at least one array has items', () => {
      const withWhoCanUse = {
        ...mockServiceDescription,
        whoCanUse: {
          id: 1,
          title: 'Who can use',
          targetAudienceTitle: null,
          targetAudience: [{ id: 1, value: 'SME' }],
          eligibilityTitle: null,
          eligibilityRequirements: [],
        },
      };
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(withWhoCanUse),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      expect(screen.getByTestId('who-can-use')).toBeInTheDocument();
    });
  });

  describe('apply functionality', () => {
    it('opens external URL in a new tab when externalUrl exists', () => {
      const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(mockServiceDescription),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      fireEvent.click(screen.getByText('Apply now'));
      expect(windowOpenSpy).toHaveBeenCalledWith(
        'http://external.example.com/apply',
        '_blank',
        'noopener,noreferrer',
      );
      windowOpenSpy.mockRestore();
    });

    it('falls back to serviceKey when externalUrl is null', () => {
      const serviceWithoutExternalUrl = {
        ...mockServiceDescription,
        applyButton: {
          id: 1,
          label: 'Apply Now',
          externalUrl: null,
        },
      };
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState(serviceWithoutExternalUrl),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      fireEvent.click(screen.getByText('Apply now'));
      expect(window.location.href).toBe('http://localhost:8080/process-list/test-service-key/start-form');
    });

    it('falls back to serviceKey when applyButton is null', () => {
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState({ ...mockServiceDescription, applyButton: null }),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      fireEvent.click(screen.getByText('Apply now'));
      expect(window.location.href).toBe('http://localhost:8080/process-list/test-service-key/start-form');
    });

    it('does not navigate when both applyButton and serviceKey are null', () => {
      portalRender(<ServiceDescription />, {
        preloadedState: createMockState({ ...mockServiceDescription, applyButton: null, serviceKey: null }),
        locationSettings: { pathname: '/services/test-service-123' },
      });
      fireEvent.click(screen.getByText('Apply now'));
      expect(window.location.href).toBe('http://localhost');
    });
  });
});
