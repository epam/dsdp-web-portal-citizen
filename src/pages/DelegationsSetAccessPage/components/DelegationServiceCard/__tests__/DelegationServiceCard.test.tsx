import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { DelegationServiceAvailable } from '../../../../../api/delegations';

import DelegationServiceCard from '../DelegationServiceCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, unknown>) => (values ? `${key} ${Object.values(values).join(' ')}` : key),
    i18n: { language: 'en' },
  }),
}));

vi.mock('#web-components/utils', () => ({
  formatLocalizedTime: vi.fn(() => '01.01.2026'),
}));

vi.mock('constants/delegations', () => ({
  DELEGATION_DATE_FORMAT: 'DD.MM.YYYY',
}));

vi.mock('#web-components/components/FullFiledSwitch', () => ({
  default: ({ value, disabled, onChange }: any) => (
    <button
      data-xpath="switch"
      data-checked={value}
      data-disabled={disabled}
      onClick={onChange}
    >
      switch
    </button>
  ),
}));

const mockService: DelegationServiceAvailable = {
  serviceId: 'svc-1',
  serviceName: 'Passport Issue',
  serviceDescription: 'Issue passport service',
  enabled: false,
  startDate: null,
  endDate: null,
};

const enabledService: DelegationServiceAvailable = {
  ...mockService,
  enabled: true,
  startDate: '2026-01-01T00:00:00Z',
};

describe('DelegationServiceCard', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders service name', () => {
    render(<DelegationServiceCard service={mockService} isLoading={false} handleToggle={vi.fn()} />);
    expect(screen.getByText('Passport Issue')).toBeInTheDocument();
  });

  it('renders service description', () => {
    render(<DelegationServiceCard service={mockService} isLoading={false} handleToggle={vi.fn()} />);
    expect(screen.getByText('Issue passport service')).toBeInTheDocument();
  });

  it('renders switch with correct value', () => {
    render(<DelegationServiceCard service={mockService} isLoading={false} handleToggle={vi.fn()} />);
    expect(screen.getByTestId('switch')).toHaveAttribute('data-checked', 'false');
  });

  it('renders switch as checked when service is enabled', () => {
    render(<DelegationServiceCard service={enabledService} isLoading={false} handleToggle={vi.fn()} />);
    expect(screen.getByTestId('switch')).toHaveAttribute('data-checked', 'true');
  });

  it('disables switch when disabled prop is true', () => {
    render(<DelegationServiceCard service={mockService} disabled isLoading={false} handleToggle={vi.fn()} />);
    expect(screen.getByTestId('switch')).toHaveAttribute('data-disabled', 'true');
  });

  it('disables switch when isLoading is true', () => {
    render(<DelegationServiceCard service={mockService} isLoading handleToggle={vi.fn()} />);
    expect(screen.getByTestId('switch')).toHaveAttribute('data-disabled', 'true');
  });

  it('calls handleToggle with inverted enabled value on switch click', () => {
    const handleToggle = vi.fn();
    render(<DelegationServiceCard service={mockService} isLoading={false} handleToggle={handleToggle} />);
    fireEvent.click(screen.getByTestId('switch'));
    expect(handleToggle).toHaveBeenCalledWith('svc-1', true);
  });

  it('calls handleToggle to disable when service is enabled', () => {
    const handleToggle = vi.fn();
    render(<DelegationServiceCard service={enabledService} isLoading={false} handleToggle={handleToggle} />);
    fireEvent.click(screen.getByTestId('switch'));
    expect(handleToggle).toHaveBeenCalledWith('svc-1', false);
  });

  it('shows permission period section when service is enabled', () => {
    render(<DelegationServiceCard service={enabledService} isLoading={false} handleToggle={vi.fn()} />);
    expect(screen.getByText('delegations.setAccess.serviceControlPanel.permissionPeriod')).toBeInTheDocument();
  });
});
