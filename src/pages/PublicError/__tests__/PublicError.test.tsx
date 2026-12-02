import React from 'react';
import {
  vi, describe, it, expect, afterEach,
} from 'vitest';
import { render, fireEvent } from '#shared/utils/testUtils';
import { ROUTES } from 'constants/routes';
import { cleanAsyncActionState } from 'store/asyncAction/slice';
import { notFoundPublicErrorProps } from 'constants/errorProps';
import ErrorPage from '../PublicError';

const mockNavigate = vi.fn();
const mockDispatch = vi.fn();

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return { ...actual, useDispatch: () => mockDispatch };
});

vi.mock('#web-components/components/Tag', () => ({
  default: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

describe('PublicError', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('generic error', () => {
    it('renders error tag, title, subtitle, description and button', () => {
      const { getByText, getByTestId } = render(<ErrorPage />);
      expect(getByText('publicError.errorTag')).toBeInTheDocument();
      expect(getByText('publicError.errorTitle')).toBeInTheDocument();
      expect(getByText('publicError.errorSubtitle')).toBeInTheDocument();
      expect(getByText('publicError.errorDescription')).toBeInTheDocument();
      expect(getByText('publicError.tryAgain')).toBeInTheDocument();
      expect(getByTestId('public-error')).toBeInTheDocument();
    });

    it('calls location.reload when try again button is clicked', () => {
      const reloadSpy = vi.fn();
      vi.stubGlobal('location', { reload: reloadSpy });
      const { getByText } = render(<ErrorPage />);
      fireEvent.click(getByText('publicError.tryAgain'));
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe('not found error', () => {
    it('renders the not found content when the error is a 404', () => {
      const { getByText, getByTestId } = render(<ErrorPage error={notFoundPublicErrorProps()} />);
      expect(getByText('publicNotFound.errorTag')).toBeInTheDocument();
      expect(getByText('publicNotFound.title')).toBeInTheDocument();
      expect(getByText('publicNotFound.subtitle')).toBeInTheDocument();
      expect(getByText('publicNotFound.description')).toBeInTheDocument();
      expect(getByText('publicNotFound.backToHome')).toBeInTheDocument();
      expect(getByTestId('public-not-found')).toBeInTheDocument();
    });

    it('cleans async action state and navigates to the backLink when the button is clicked', () => {
      const { getByText } = render(<ErrorPage error={notFoundPublicErrorProps()} />);
      fireEvent.click(getByText('publicNotFound.backToHome'));
      expect(mockDispatch).toHaveBeenCalledWith(cleanAsyncActionState());
      expect(mockNavigate).toHaveBeenCalledWith(ROUTES.HOME);
    });
  });

  describe('text overrides', () => {
    it('prefers the errorSubtitle and errorDescription props over the generic content', () => {
      const { getByText, queryByText } = render(
        <ErrorPage errorSubtitle="Custom subtitle" errorDescription="Custom description" />,
      );
      expect(getByText('Custom subtitle')).toBeInTheDocument();
      expect(getByText('Custom description')).toBeInTheDocument();
      expect(queryByText('publicError.errorSubtitle')).not.toBeInTheDocument();
      expect(queryByText('publicError.errorDescription')).not.toBeInTheDocument();
      expect(getByText('publicError.errorTitle')).toBeInTheDocument();
    });

    it('prefers the overrides over status-specific content', () => {
      const { getByText, queryByText } = render(
        <ErrorPage
          error={notFoundPublicErrorProps()}
          errorSubtitle="Custom subtitle"
          errorDescription="Custom description"
        />,
      );
      expect(getByText('Custom subtitle')).toBeInTheDocument();
      expect(getByText('Custom description')).toBeInTheDocument();
      expect(queryByText('publicNotFound.subtitle')).not.toBeInTheDocument();
      expect(getByText('publicNotFound.backToHome')).toBeInTheDocument();
    });
  });
});
