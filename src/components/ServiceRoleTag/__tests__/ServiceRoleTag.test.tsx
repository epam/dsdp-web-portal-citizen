import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { BUSINESS_ROLES } from 'constants/roles';
import { render, screen } from '#shared/utils/testUtils';
import ServiceRoleTag from '../ServiceRoleTag';

vi.mock('../ServiceRoleTag.styles', () => ({ default: () => ({}) }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string) => k,
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('@phosphor-icons/react', () => ({
  BuildingOfficeIcon: ({ className }: any) => <svg data-xpath="building-office-icon" className={className} />,
  SuitcaseSimpleIcon: ({ className }: any) => <svg data-xpath="suitcase-simple-icon" className={className} />,
  UserIcon: ({ className }: any) => <svg data-xpath="user-icon" className={className} />,
}));

describe('ServiceRoleTag', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders label for BUSINESS_USER role', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.BUSINESS_USER} />);
    expect(screen.getByText('userRoles.legalEntity')).toBeInTheDocument();
  });

  it('renders label for ENTREPRENEUR role', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.ENTREPRENEUR} />);
    expect(screen.getByText('userRoles.entrepreneur')).toBeInTheDocument();
  });

  it('renders label for NATURAL_PERSON role', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.NATURAL_PERSON} />);
    expect(screen.getByText('userRoles.naturalPerson')).toBeInTheDocument();
  });

  it('renders BuildingOfficeIcon for BUSINESS_USER', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.BUSINESS_USER} />);
    expect(screen.getByTestId('building-office-icon')).toBeInTheDocument();
  });

  it('renders BuildingOfficeIcon for BUSINESS_USER_HAS_STAMP', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.BUSINESS_USER_HAS_STAMP} />);
    expect(screen.getByTestId('building-office-icon')).toBeInTheDocument();
  });

  it('renders SuitcaseSimpleIcon for ENTREPRENEUR', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.ENTREPRENEUR} />);
    expect(screen.getByTestId('suitcase-simple-icon')).toBeInTheDocument();
  });

  it('renders SuitcaseSimpleIcon for ENTREPRENEUR_HAS_STAMP', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.ENTREPRENEUR_HAS_STAMP} />);
    expect(screen.getByTestId('suitcase-simple-icon')).toBeInTheDocument();
  });

  it('renders UserIcon for NATURAL_PERSON', () => {
    render(<ServiceRoleTag role={BUSINESS_ROLES.NATURAL_PERSON} />);
    expect(screen.getByTestId('user-icon')).toBeInTheDocument();
  });

  it('applies custom className to root element', () => {
    const { container } = render(<ServiceRoleTag role={BUSINESS_ROLES.ENTREPRENEUR} className="my-class" />);
    expect(container.firstChild).toHaveClass('my-class');
  });
});
