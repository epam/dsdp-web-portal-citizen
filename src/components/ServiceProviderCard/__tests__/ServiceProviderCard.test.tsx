import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ServiceProviderCard from '../ServiceProviderCard';

const mockProvider = {
  id: 1,
  documentId: 'prov1',
  name: 'State Agency',
  description: 'Provider description text',
  logo: null,
  services: [{ id: 1 }, { id: 2 }],
};

describe('ServiceProviderCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders provider name', () => {
    render(<ServiceProviderCard provider={mockProvider as any} />);
    expect(screen.getByText('State Agency')).toBeInTheDocument();
  });

  it('renders provider description', () => {
    render(<ServiceProviderCard provider={mockProvider as any} />);
    expect(screen.getByText('Provider description text')).toBeInTheDocument();
  });

  it('renders service count when no caption provided', () => {
    render(<ServiceProviderCard provider={mockProvider as any} />);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('renders available services caption with count when provided', () => {
    render(
      <ServiceProviderCard
        provider={mockProvider as any}
        availableServicesCaption="Services"
      />,
    );
    expect(screen.getByText('Services: 2')).toBeInTheDocument();
  });

  it('shows 0 count when services is null', () => {
    const provNoServices = { ...mockProvider, services: null };
    render(<ServiceProviderCard provider={provNoServices as any} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('calls onClick when card is clicked', () => {
    const onClick = vi.fn();
    render(<ServiceProviderCard provider={mockProvider as any} onClick={onClick} />);
    fireEvent.click(screen.getByText('State Agency'));
    expect(onClick).toHaveBeenCalled();
  });

  it('renders logo when provided', () => {
    const provWithLogo = { ...mockProvider, logo: { url: '/logo.png', alt: 'Agency logo' } };
    render(<ServiceProviderCard provider={provWithLogo as any} />);
    expect(screen.getByAltText('Agency logo')).toBeInTheDocument();
  });

  it('renders defaultProviderImage when provider has no logo', () => {
    render(
      <ServiceProviderCard
        provider={mockProvider as any}
        defaultProviderImage={{ url: '/default.png', alt: 'Default logo' }}
      />,
    );
    expect(screen.getByAltText('Default logo')).toBeInTheDocument();
  });

  it('does not render description when null', () => {
    const provNoDesc = { ...mockProvider, description: null };
    render(<ServiceProviderCard provider={provNoDesc as any} />);
    expect(screen.queryByText('Provider description text')).toBeNull();
  });

  it('opens on Enter and is exposed as a link', () => {
    const onClick = vi.fn();
    render(<ServiceProviderCard provider={mockProvider as any} onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('link'), { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is not a link without onClick', () => {
    render(<ServiceProviderCard provider={mockProvider as any} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
