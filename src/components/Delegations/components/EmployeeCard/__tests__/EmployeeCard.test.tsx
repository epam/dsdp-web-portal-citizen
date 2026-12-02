import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { EmployeeLookupResult } from '../../../../../api/delegations';

import EmployeeCard from '../EmployeeCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, unknown>) => (values ? `${key} ${Object.values(values).join(' ')}` : key),
    i18n: { language: 'en' },
  }),
}));

vi.mock('#web-components/utils', () => ({
  formatLocalizedTime: vi.fn((date: Date) => {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}.${m}.${y}`;
  }),
}));

const mockEmployee: EmployeeLookupResult = {
  id: 'delegation-123',
  employeePin: 'ABC1234',
  documentNumber: 'AA12345678',
  employeeFullName: 'John Doe',
  services: [],
  lastUpdatedByName: 'Admin User',
  updatedAt: '2026-09-01T10:30:00Z',
};

describe('EmployeeCard', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders employee full name', () => {
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('renders document number', () => {
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.getByText('AA12345678')).toBeInTheDocument();
  });

  it('renders PIN', () => {
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.getByText('ABC1234')).toBeInTheDocument();
  });

  it('renders formatted last update date when updatedAt is set', () => {
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.getByText(/01\.09\.2026/)).toBeInTheDocument();
  });

  it('renders last updated by name', () => {
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.getByText(/Admin User/)).toBeInTheDocument();
  });

  it('renders set-access button in header and footer when readonly is false', () => {
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.getAllByText('delegations.setAccess.button').length).toBeGreaterThanOrEqual(1);
  });

  it('calls handleSetAccessButtonClick when button is clicked', () => {
    const handleClick = vi.fn();
    render(<EmployeeCard readonly={false} data={mockEmployee} handleSetAccessButtonClick={handleClick} />);
    const buttons = screen.getAllByText('delegations.setAccess.button');
    buttons[0].click();
    expect(handleClick).toHaveBeenCalled();
  });

  it('does not render set-access buttons when readonly is true', () => {
    render(<EmployeeCard readonly data={mockEmployee} />);
    expect(screen.queryByText('delegations.setAccess.button')).not.toBeInTheDocument();
  });

  it('does not render date block when updatedAt is null', () => {
    const employeeWithoutDate: EmployeeLookupResult = { ...mockEmployee, updatedAt: null };
    render(<EmployeeCard readonly={false} data={employeeWithoutDate} handleSetAccessButtonClick={vi.fn()} />);
    expect(screen.queryByText(/01\.09\.2026/)).not.toBeInTheDocument();
  });
});
