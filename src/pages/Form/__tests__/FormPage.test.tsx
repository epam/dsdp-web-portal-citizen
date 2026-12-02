import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { getFormRequest, selectForm, selectFormLoading } from 'store/forms';
import { render, screen } from '#shared/utils/testUtils';
import FormPage from '../FormPage';

vi.mock('react-router', () => ({
  useParams: vi.fn(),
}));

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
  };
});

vi.mock('components/Layouts/Form', () => ({
  default: ({ title, isLoading, components }: any) => (
    <div data-xpath="form-layout">
      <h1>{title}</h1>
      {isLoading && <span>Loading...</span>}
      <div data-xpath="components-count">{components?.length || 0}</div>
    </div>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

describe('FormPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useParams as any).mockReturnValue({ formId: '456' });
  });

  it('dispatches getFormRequest on mount', () => {
    (useSelector as any).mockReturnValue(null);
    render(<FormPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getFormRequest('456'));
  });

  it('renders form title and components when loaded', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectForm) return { title: 'Form Title', components: [{}, {}, {}] };
      if (selector === selectFormLoading) return false;
      return null;
    });

    render(<FormPage />);
    expect(screen.getByText('regulation:Form Title')).toBeInTheDocument();
    expect(screen.getByTestId('components-count')).toHaveTextContent('3');
  });

  it('renders loading state', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectFormLoading) return true;
      return null;
    });

    render(<FormPage />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
