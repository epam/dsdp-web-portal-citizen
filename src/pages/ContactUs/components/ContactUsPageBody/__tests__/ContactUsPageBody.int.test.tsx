import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ContactUsPageBody, { ContactUsPageBodyProps } from '../ContactUsPageBody';

vi.mock('react-i18next', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-i18next')>();
  return { ...original, useTranslation: () => ({ t: (key: string) => key }) };
});

vi.mock('../../ContactUsForm', () => ({
  default: (props: any) => {
    (global as any).__formProps = props;
    return <div data-xpath="contact-us-form" />;
  },
}));

vi.mock('../../ContactUsForm/ContactUsFormSuccess', () => ({
  default: ({ requestId, handleBackLinkClick }: any) => (
    <div data-xpath="contact-us-success" data-request-id={requestId}>
      <button type="button" onClick={handleBackLinkClick}>back</button>
    </div>
  ),
}));

const baseProps: ContactUsPageBodyProps = {
  isSuccess: false,
  requestId: null,
  handleBackHomeLinkClick: vi.fn(),
  onSubmit: vi.fn(),
  control: {} as any,
  handleSubmit: vi.fn((fn: any) => fn) as any,
  trigger: vi.fn() as any,
  isSubmitting: false,
  consentText: null,
};

describe('ContactUsPageBody', () => {
  beforeEach(() => {
    (global as any).__formProps = null;
    vi.clearAllMocks();
  });

  describe('success state', () => {
    it('should render ContactUsFormSuccess instead of the form', () => {
      render(<ContactUsPageBody {...baseProps} isSuccess />);
      expect(screen.getByTestId('contact-us-success')).toBeTruthy();
      expect(screen.queryByTestId('contact-us-form')).toBeNull();
    });

    it('should pass requestId to ContactUsFormSuccess', () => {
      render(<ContactUsPageBody {...baseProps} isSuccess requestId="req-99" />);
      expect(screen.getByTestId('contact-us-success').getAttribute('data-request-id')).toBe('req-99');
    });

    it('should call handleBackHomeLinkClick when the back button is clicked', () => {
      const handleBackHomeLinkClick = vi.fn();
      render(<ContactUsPageBody {...baseProps} isSuccess handleBackHomeLinkClick={handleBackHomeLinkClick} />);
      fireEvent.click(screen.getByRole('button', { name: 'back' }));
      expect(handleBackHomeLinkClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('form state', () => {
    it('should render ContactUsForm instead of the success view', () => {
      render(<ContactUsPageBody {...baseProps} />);
      expect(screen.getByTestId('contact-us-form')).toBeTruthy();
      expect(screen.queryByTestId('contact-us-success')).toBeNull();
    });

    it('should forward the form props and keep the body-only props out', () => {
      const onSubmit = vi.fn();
      render(<ContactUsPageBody {...baseProps} onSubmit={onSubmit} isSubmitting consentText="Consent label" />);

      const formProps = (global as any).__formProps;
      expect(formProps.onSubmit).toBe(onSubmit);
      expect(formProps.isSubmitting).toBe(true);
      expect(formProps.consentText).toBe('Consent label');
      expect(formProps).not.toHaveProperty('isSuccess');
      expect(formProps).not.toHaveProperty('requestId');
      expect(formProps).not.toHaveProperty('handleBackHomeLinkClick');
    });
  });
});
