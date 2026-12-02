import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ServiceItemCard from '../ServiceItemCard';

const mockNavigate = vi.fn();

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockService = {
  id: 1,
  documentId: 'svc1',
  title: 'Digital Service',
  description: 'Service description',
  icon: null,
};

describe('ServiceItemCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders service title and description', () => {
    render(<ServiceItemCard service={mockService as any} />);
    expect(screen.getByText('Digital Service')).toBeInTheDocument();
    expect(screen.getByText('Service description')).toBeInTheDocument();
  });

  it('navigates to service description page on click when no onClick prop', () => {
    render(<ServiceItemCard service={mockService as any} />);
    fireEvent.click(screen.getByText('Digital Service'));
    expect(mockNavigate).toHaveBeenCalled();
  });

  it('calls onClick prop instead of navigating when provided', () => {
    const onClick = vi.fn();
    render(<ServiceItemCard service={mockService as any} onClick={onClick} />);
    fireEvent.click(screen.getByText('Digital Service'));
    expect(onClick).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('renders defaultImage when service has no icon', () => {
    render(
      <ServiceItemCard
        service={mockService as any}
        defaultImage={{ url: '/default.png', alt: 'Default icon' }}
      />,
    );
    expect(screen.getByAltText('Default icon')).toBeInTheDocument();
  });

  it('sets data-xpath attribute when provided', () => {
    render(<ServiceItemCard service={mockService as any} data-xpath="my-service-card" />);
    expect(screen.getByTestId('my-service-card')).toBeInTheDocument();
  });

  it('shows owner, cost and processing time when they are set', () => {
    render(
      <ServiceItemCard
        service={{
          ...mockService, cost: '10 units', processingTime: '5 days', provider: { name: 'Test provider' },
        } as any}
      />,
    );
    expect(screen.getByText('Test provider')).toBeInTheDocument();
    expect(screen.getByText('10 units')).toBeInTheDocument();
    expect(screen.getByText('5 days')).toBeInTheDocument();
  });

  it('hides attributes that are empty', () => {
    render(<ServiceItemCard service={{
      ...mockService, cost: '  ', processingTime: null, provider: null,
    } as any}
    />);
    expect(screen.queryByText('pages:servicePage.costLabel')).toBeNull();
    expect(screen.queryByText('pages:servicePage.processingTimeLabel')).toBeNull();
    expect(screen.queryByText('pages:servicePage.serviceOwnerLabel')).toBeNull();
  });

  it('opens the service on Enter', () => {
    render(<ServiceItemCard service={mockService as any} />);
    fireEvent.keyDown(screen.getByRole('link'), { key: 'Enter' });
    expect(mockNavigate).toHaveBeenCalled();
  });

  it('is not clickable and shows the actions instead of the arrow when actions are passed', () => {
    render(<ServiceItemCard service={mockService as any} actions={<button type="button">Go</button>} />);
    expect(screen.queryByRole('link')).toBeNull();
    fireEvent.click(screen.getByText('Digital Service'));
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
  });

  it('opens on Enter and is exposed as a link', () => {
    const onClick = vi.fn();
    render(<ServiceItemCard service={mockService as any} onClick={onClick} />);
    fireEvent.keyDown(screen.getByRole('link'), { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is not a link when it has its own actions', () => {
    render(<ServiceItemCard service={mockService as any} actions={<button type="button">Go</button>} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
