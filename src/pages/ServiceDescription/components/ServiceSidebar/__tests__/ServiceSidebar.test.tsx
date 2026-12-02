import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import type { DigitalServiceDetails } from 'api/cms';
import ServiceSidebar from '../ServiceSidebar';

vi.mock('../ServiceSidebar.styles', () => ({ useStyles: () => ({}) }));

vi.mock('components/HelpDesk/DetailRow', () => ({
  default: ({ label, type, value, displayedValue }: any) => {
    const protocols: Record<string, string> = { email: 'mailto:', phone: 'tel:', link: '' };
    return (
      <div data-xpath="detail-row">
        <span>{label}</span>
        {type ? (
          <a href={protocols[type] + value} {...(type === 'link' ? { target: '_blank' } : {})}>
            {displayedValue || value}
          </a>
        ) : (
          <span>{value}</span>
        )}
      </div>
    );
  },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const baseService = {
  serviceKey: 'service-key',
  provider: null,
  cost: null,
  processingTime: null,
  applyButton: null,
  helpdesk: null,
} as unknown as DigitalServiceDetails;

const makeService = (overrides: Record<string, unknown> = {}) => ({
  ...baseService,
  ...overrides,
}) as DigitalServiceDetails;

describe('ServiceSidebar', () => {
  const onApplyClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders only the apply button for a minimal service', () => {
    render(<ServiceSidebar serviceDescription={baseService} onApplyClick={onApplyClick} />);
    const button = screen.getByRole('button');
    expect(button).toBeEnabled();
    expect(screen.getByText('servicePage.applyNowLabel')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('calls onApplyClick when the apply button is clicked', () => {
    render(<ServiceSidebar serviceDescription={baseService} onApplyClick={onApplyClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onApplyClick).toHaveBeenCalled();
  });

  it('marks the apply button as blocked in preview mode', () => {
    render(<ServiceSidebar serviceDescription={baseService} onApplyClick={onApplyClick} />);
    expect(screen.getByRole('button')).toHaveAttribute('data-disable-in-preview');
  });

  it('disables apply when there is no service key and no external url', () => {
    const service = makeService({ serviceKey: null, applyButton: null });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('enables apply with an external url even without a service key', () => {
    const service = makeService({
      serviceKey: null,
      applyButton: { externalUrl: 'https://apply.example.com', label: 'Apply now' },
    });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByRole('button')).toBeEnabled();
    expect(screen.getByText('Apply now')).toBeInTheDocument();
  });

  it('renders provider logo with alternative text fallback to provider name', () => {
    const service = makeService({
      provider: { name: 'Tax Agency', logo: { url: '/uploads/logo.png', alternativeText: null } },
    });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByAltText('Tax Agency')).toBeInTheDocument();
    expect(screen.getByText('Tax Agency')).toBeInTheDocument();
    expect(screen.getByText('servicePage.serviceOwnerLabel')).toBeInTheDocument();
  });

  it('renders provider logo with explicit alternative text', () => {
    const service = makeService({
      provider: { name: 'Tax Agency', logo: { url: '/uploads/logo.png', alternativeText: 'Agency logo' } },
    });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByAltText('Agency logo')).toBeInTheDocument();
  });

  it('renders cost and processing time rows when provided', () => {
    const service = makeService({ cost: 'Free', processingTime: '5 days' });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('5 days')).toBeInTheDocument();
    expect(screen.getByText('servicePage.costLabel')).toBeInTheDocument();
    expect(screen.getByText('servicePage.processingTimeLabel')).toBeInTheDocument();
  });

  it('hides the helpdesk section when helpdesk has no contact fields', () => {
    const service = makeService({ helpdesk: { title: 'Helpdesk' } });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.queryByText('Helpdesk')).not.toBeInTheDocument();
  });

  it('renders all helpdesk contact rows', () => {
    const service = makeService({
      helpdesk: {
        title: 'Helpdesk',
        phone: '+994 12 345 67 89',
        email: 'support@example.com',
        workingHours: 'Mon-Fri 9:00-18:00',
        website: 'https://example.com',
        websiteLabel: 'example.com',
      },
    });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);

    expect(screen.getByText('Helpdesk')).toBeInTheDocument();
    const phoneLink = screen.getByText('+994 12 345 67 89').closest('a');
    expect(phoneLink).toHaveAttribute('href', 'tel:+994 12 345 67 89');
    const emailLink = screen.getByText('support@example.com').closest('a');
    expect(emailLink).toHaveAttribute('href', 'mailto:support@example.com');
    expect(screen.getByText('Mon-Fri 9:00-18:00')).toBeInTheDocument();
    const websiteLink = screen.getByText('example.com').closest('a');
    expect(websiteLink).toHaveAttribute('href', 'https://example.com');
    expect(websiteLink).toHaveAttribute('target', '_blank');
  });

  it('falls back to the website url when no website label is provided', () => {
    const service = makeService({
      helpdesk: { website: 'https://example.com', websiteLabel: null },
    });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByText('https://example.com')).toBeInTheDocument();
  });

  it('renders helpdesk without title', () => {
    const service = makeService({
      helpdesk: { phone: '+994 12 000 00 00' },
    });
    render(<ServiceSidebar serviceDescription={service} onApplyClick={onApplyClick} />);
    expect(screen.getByText('+994 12 000 00 00')).toBeInTheDocument();
  });
});
