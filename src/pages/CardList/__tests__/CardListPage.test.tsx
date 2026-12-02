import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import {
  getCardListRequest,
  selectCardList,
  selectCardListLoading,
} from 'store/cards';
import CardListPage from '../CardListPage';

const mockNavigate = vi.fn();

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return { ...actual, useDispatch: vi.fn(), useSelector: vi.fn() };
});

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: vi.fn(() => ({ pathname: '/' })),
    useMatch: vi.fn(),
    Link: ({ children, to }: any) => <a href={to}>{children}</a>,
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string) => s,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, title }: any) => (
    <div data-xpath="standard-layout">
      <h1>{title}</h1>
      {children}
    </div>
  ),
}));

vi.mock('#web-components/components/MenuPanel', () => ({
  MenuEmptyListPlaceholder: ({ message }: any) => (
    <div data-xpath="empty-placeholder">{message}</div>
  ),
}));

vi.mock('components/PublicTileCard', () => ({
  default: ({ item, onClick, imageSrc }: any) => (
    <div
      data-xpath="tile-card"
      data-image-src={imageSrc}
      onClick={onClick}
      onKeyDown={onClick}
      role="button"
      tabIndex={0}
    >
      {item.title}
      {item.description && <span>{item.description}</span>}
    </div>
  ),
}));

vi.mock('assets/shielded-leaf.png', () => ({ default: 'shielded-leaf.png' }));

const mockList = [
  {
    id: '1', name: 'Card 1', description: 'Desc 1', icon: '/uploads/youtube_95f904cb22.svg',
  },
];

describe('CardListPage', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as any).mockReturnValue(dispatchMock);
  });

  it('dispatches getCardListRequest on mount', () => {
    (useSelector as any).mockReturnValue([]);
    render(<CardListPage />);
    expect(dispatchMock).toHaveBeenCalledWith(getCardListRequest());
  });

  it('renders list items', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardList) return mockList;
      if (selector === selectCardListLoading) return false;
      return [];
    });
    render(<CardListPage />);
    expect(screen.getByText('regulation:Card 1')).toBeInTheDocument();
    expect(screen.getByText('regulation:Desc 1')).toBeInTheDocument();
  });

  it('uses card icon path as image source', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardList) return mockList;
      if (selector === selectCardListLoading) return false;
      return [];
    });
    render(<CardListPage />);
    expect(screen.getByTestId('tile-card'))
      .toHaveAttribute('data-image-src', '/uploads/youtube_95f904cb22.svg');
  });

  it('falls back to default image and omits description when card has neither', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardList) {
        return [{
          id: '2', name: 'Card 2', icon: null, description: null,
        }];
      }
      if (selector === selectCardListLoading) return false;
      return [];
    });
    render(<CardListPage />);
    expect(screen.getByTestId('tile-card')).toHaveAttribute('data-image-src', 'shielded-leaf.png');
    expect(screen.queryByText(/regulation:null/)).toBeNull();
  });

  it('renders empty placeholder when list is empty and not loading', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardList) return [];
      if (selector === selectCardListLoading) return false;
      return [];
    });
    render(<CardListPage />);
    expect(screen.getByTestId('empty-placeholder')).toBeInTheDocument();
  });

  it('does not render empty placeholder while loading', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardList) return [];
      if (selector === selectCardListLoading) return true;
      return [];
    });
    render(<CardListPage />);
    expect(screen.queryByTestId('empty-placeholder')).toBeNull();
  });

  it('navigates to card details when item is clicked', () => {
    (useSelector as any).mockImplementation((selector: any) => {
      if (selector === selectCardList) return mockList;
      if (selector === selectCardListLoading) return false;
      return [];
    });
    render(<CardListPage />);
    fireEvent.click(screen.getByTestId('tile-card'));
    expect(mockNavigate).toHaveBeenCalledWith('/card-list/1');
  });
});
