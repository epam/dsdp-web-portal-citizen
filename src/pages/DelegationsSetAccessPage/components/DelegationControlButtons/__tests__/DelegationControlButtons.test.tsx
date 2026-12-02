import React from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

vi.mock('#web-components/index', () => ({
  ButtonVariants: { link: 'link' },
  IconButton: ({ children, onClick, disabled }: any) => (
    <button data-xpath="mobile-icon-btn" onClick={onClick} disabled={disabled}>{children}</button>
  ),
  Popper: ({ open, children }: any) => (open ? <div data-xpath="popper">{children}</div> : null),
}));

vi.mock('#web-components/components/Button', () => ({
  default: ({ children, onClick, disabled }: any) => (
    <button onClick={onClick} disabled={disabled}>{children}</button>
  ),
}));

import DelegationControlButtons from '../DelegationControlButtons';

describe('DelegationControlButtons', () => {
  const defaultProps = {
    isAllowDisabled: false,
    isDisallowDisabled: false,
    handleAllowAll: vi.fn(),
    handleDisallowAll: vi.fn(),
  };

  beforeEach(() => { vi.clearAllMocks(); });

  it('renders allowAll and disallowAll buttons', () => {
    render(<DelegationControlButtons {...defaultProps} />);
    expect(screen.getByText('delegations.setAccess.serviceControlPanel.allowAll')).toBeInTheDocument();
    expect(screen.getByText('delegations.setAccess.serviceControlPanel.disallowAll')).toBeInTheDocument();
  });

  it('calls handleAllowAll when allowAll button is clicked', () => {
    const handleAllowAll = vi.fn();
    render(<DelegationControlButtons {...defaultProps} handleAllowAll={handleAllowAll} />);
    const buttons = screen.getAllByText('delegations.setAccess.serviceControlPanel.allowAll');
    fireEvent.click(buttons[0]);
    expect(handleAllowAll).toHaveBeenCalled();
  });

  it('calls handleDisallowAll when disallowAll button is clicked', () => {
    const handleDisallowAll = vi.fn();
    render(<DelegationControlButtons {...defaultProps} handleDisallowAll={handleDisallowAll} />);
    const buttons = screen.getAllByText('delegations.setAccess.serviceControlPanel.disallowAll');
    fireEvent.click(buttons[0]);
    expect(handleDisallowAll).toHaveBeenCalled();
  });

  it('disables allowAll button when isAllowDisabled is true', () => {
    render(<DelegationControlButtons {...defaultProps} isAllowDisabled />);
    const buttons = screen.getAllByText('delegations.setAccess.serviceControlPanel.allowAll');
    expect(buttons[0]).toBeDisabled();
  });

  it('disables disallowAll button when isDisallowDisabled is true', () => {
    render(<DelegationControlButtons {...defaultProps} isDisallowDisabled />);
    const buttons = screen.getAllByText('delegations.setAccess.serviceControlPanel.disallowAll');
    expect(buttons[0]).toBeDisabled();
  });

  it('disables all buttons when disabled prop is true', () => {
    render(<DelegationControlButtons {...defaultProps} disabled />);
    const allowButtons = screen.getAllByText('delegations.setAccess.serviceControlPanel.allowAll');
    const disallowButtons = screen.getAllByText('delegations.setAccess.serviceControlPanel.disallowAll');
    expect(allowButtons[0]).toBeDisabled();
    expect(disallowButtons[0]).toBeDisabled();
  });

  it('renders the mobile icon button', () => {
    render(<DelegationControlButtons {...defaultProps} />);
    expect(screen.getByTestId('mobile-icon-btn')).toBeInTheDocument();
  });

  it('opens popper when mobile icon button is clicked', () => {
    render(<DelegationControlButtons {...defaultProps} />);
    expect(screen.queryByTestId('popper')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('mobile-icon-btn'));
    expect(screen.getByTestId('popper')).toBeInTheDocument();
  });

  it('closes popper after clicking allowAll inside it', () => {
    const handleAllowAll = vi.fn();
    render(<DelegationControlButtons {...defaultProps} handleAllowAll={handleAllowAll} />);
    fireEvent.click(screen.getByTestId('mobile-icon-btn'));
    const popperAllowButtons = screen.getAllByText('delegations.setAccess.serviceControlPanel.allowAll');
    fireEvent.click(popperAllowButtons[popperAllowButtons.length - 1]);
    expect(handleAllowAll).toHaveBeenCalled();
    expect(screen.queryByTestId('popper')).not.toBeInTheDocument();
  });
});