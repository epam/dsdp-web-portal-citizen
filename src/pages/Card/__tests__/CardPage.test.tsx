import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  getCardClean, getCardRequest, selectCard, selectCardLoading,
} from 'store/cards';
import { render, screen } from '#shared/utils/testUtils';
import CardPage from '../CardPage';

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
      <div data-xpath="components-count">{components.length}</div>
    </div>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

describe('CardPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
    (useParams as any).mockReturnValue({ cardId: '123' });
  });

  it('dispatches getCardRequest on mount', () => {
    (useSelector as any).mockReturnValue(null); // card
    render(<CardPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getCardRequest('123'));
  });

  it('renders card title and components when loaded', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCard) return { title: 'Card Title', components: [{}, {}] };
      if (selector === selectCardLoading) return false;
      return null;
    });

    render(<CardPage />);
    expect(screen.getByText('regulation:Card Title')).toBeInTheDocument();
    expect(screen.getByTestId('components-count')).toHaveTextContent('2');
  });

  it('dispatches getCardClean on unmount', () => {
    (useSelector as any).mockReturnValue(null); // card
    const { unmount } = render(<CardPage />);

    unmount();

    expect(dispatchMock).toHaveBeenCalledWith(getCardClean());
  });

  it('renders loading state', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardLoading) return true;
      return null;
    });

    render(<CardPage />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
