import React from 'react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { portalRender, screen, fireEvent } from '#shared/utils/testUtils';

vi.mock('#web-components/components/Modal', () => ({
  default: ({
    isOpen, onOpenChange, onSubmit, title, submitText, cancelText, children, submitBtnDisabled,
  }: any) => {
    if (!isOpen) return null;
    return (
      <div data-xpath="modal">
        <div data-xpath="modal-title">{title}</div>
        <div data-xpath="modal-content">{children}</div>
        <button data-xpath="submit-btn" onClick={onSubmit} disabled={submitBtnDisabled}>
          {submitText}
        </button>
        <button data-xpath="cancel-btn" onClick={() => onOpenChange(false)}>
          {cancelText}
        </button>
      </div>
    );
  },
}));

// import after mocks
import RemoveEmployeeModal from '../RemoveEmployeeModal';

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onConfirm: vi.fn(),
  servicesCount: 0,
};

describe('RemoveEmployeeModal', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders nothing when isOpen is false', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} isOpen={false} />);
    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('renders modal when isOpen is true', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} />);
    expect(screen.getByTestId('modal')).toBeInTheDocument();
  });

  it('shows doesntHaveServices text when servicesCount is 0', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} servicesCount={0} />);
    expect(screen.getByText('delegations.removeEmployee.modal.doesntHaveServices')).toBeInTheDocument();
  });

  it('shows haveServices text when servicesCount is greater than 0', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} servicesCount={3} />);
    expect(screen.getByText(/delegations.removeEmployee.modal.haveServices/)).toBeInTheDocument();
  });

  it('calls onConfirm when submit button is clicked', () => {
    const onConfirm = vi.fn();
    portalRender(<RemoveEmployeeModal {...defaultProps} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when cancel triggers onOpenChange(false)', () => {
    const onClose = vi.fn();
    portalRender(<RemoveEmployeeModal {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByTestId('cancel-btn'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('disables submit button when isLoading is true', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} isLoading />);
    expect(screen.getByTestId('submit-btn')).toBeDisabled();
  });

  it('enables submit button when isLoading is false', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} isLoading={false} />);
    expect(screen.getByTestId('submit-btn')).not.toBeDisabled();
  });

  it('renders the view application log button', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} />);
    expect(screen.getByText('delegations.viewApplicationLog')).toBeInTheDocument();
  });

  it('renders the modal subtitle', () => {
    portalRender(<RemoveEmployeeModal {...defaultProps} />);
    expect(screen.getByText('delegations.removeEmployee.modal.subtitle')).toBeInTheDocument();
  });
});