import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { fireEvent, act } from '@testing-library/react';
import { render, screen } from '#shared/utils/testUtils';
import { BUSINESS_ROLES } from 'constants/roles';
import TagsContainer from '../TagsContainer';

vi.mock('../TagsContainer.styles', () => ({
  default: () => ({}),
  GAP_PX: 6,
  OVERFLOW_TAG_MIN_WIDTH: 48,
  DROPDOWN_MAX_WIDTH_PX: 726,
  DROPDOWN_AVAILABLE_WIDTH_PX: 702,
  DROPDOWN_PADDING_PX: 24,
}));

vi.mock('components/ServiceRoleTag', () => ({
  default: ({ role }: any) => (
    <span data-testid="role-tag" data-xpath="role-tag" data-role={role}>{role}</span>
  ),
}));

vi.mock('#web-components/components/Tag', () => ({
  default: ({ children, forcePressed, className }: {
    children: React.ReactNode;
    forcePressed?: boolean;
    className?: string;
  }) => (
    <span
      data-testid="category"
      data-xpath="category"
      data-force-pressed={String(Boolean(forcePressed))}
      className={className}
    >
      {children}
    </span>
  ),
}));

const TAGS = [
  { id: 1, name: 'Tag One' },
  { id: 2, name: 'Tag Two' },
  { id: 3, name: 'Tag Three' },
];

// GAP_PX=6, OVERFLOW_TAG_MIN_WIDTH=48 (from mock above)
// With tagWidth=80 and containerWidth=150:
//   totalWidth = 80 + 86 + 86 = 252 > 150 → overflow
//   i=0: 0 + 80 + (6+48)=54 = 134 <= 150 ✓ → count=1, usedWidth=80
//   i=1: 80 + 86 + 54 = 220 > 150 ✗ → break
//   visibleCount = max(1,1) = 1, hiddenCount = 2, overflow category = "+2"

let resizeCallback: ((entries: ResizeObserverEntry[]) => void) | null = null;
const mockObserve = vi.fn();
const mockDisconnect = vi.fn();

const triggerResize = (width: number) => {
  act(() => {
    resizeCallback?.([{ contentRect: { width } } as unknown as ResizeObserverEntry]);
  });
};

const mockTagWidth = (width: number) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    width,
    height: 32,
    top: 0,
    left: 0,
    right: width,
    bottom: 32,
    x: 0,
    y: 0,
    toJSON: () => {},
  } as DOMRect);
};

describe('TagsContainer', () => {
  beforeEach(() => {
    resizeCallback = null;
    vi.clearAllMocks();
    vi.stubGlobal(
      'ResizeObserver',
      vi.fn().mockImplementation(function ResizeObserverMock(cb: (entries: ResizeObserverEntry[]) => void) {
        resizeCallback = cb;
        return { observe: mockObserve, disconnect: mockDisconnect };
      }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('basic rendering', () => {
    it('renders all tags before container is measured', () => {
      render(<TagsContainer categories={TAGS} />);
      // containerWidth = 0 → visibleCount = categories.length (all shown)
      // DOM: measure layer (3 hidden) + visible (3) = 6
      expect(screen.getAllByTestId('category')).toHaveLength(6);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('renders nothing when categories array is empty', () => {
      render(<TagsContainer categories={[]} />);
      expect(screen.queryAllByTestId('category')).toHaveLength(0);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('applies className to the root element', () => {
      const { container } = render(<TagsContainer categories={TAGS} className="custom-class" />);
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('overflow detection', () => {
    it('shows all categories and no overflow button when categories fit in container', () => {
      mockTagWidth(80);
      render(<TagsContainer categories={TAGS} />);
      triggerResize(500); // wide enough for all 3 categories (totalWidth = 256)

      // measure layer (3) + visible (3) = 6; no overflow button
      expect(screen.getAllByTestId('category')).toHaveLength(6);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('shows overflow button with correct hidden count when categories do not fit', () => {
      mockTagWidth(80);
      render(<TagsContainer categories={TAGS} />);
      triggerResize(150); // only 1 category fits → "+2"

      const overflowButton = screen.getByRole('button');
      expect(overflowButton.querySelector('[data-xpath="category"]')?.textContent).toBe('+2');
    });

    it('always shows at least 1 category even when container is very narrow', () => {
      mockTagWidth(200);
      render(<TagsContainer categories={TAGS} />);
      triggerResize(10); // extremely narrow

      // visibleCount = Math.max(1, 0) = 1
      expect(screen.getAllByText('Tag One').length).toBeGreaterThan(0);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('recalculates visible count when container is resized', () => {
      mockTagWidth(80);
      render(<TagsContainer categories={TAGS} />);

      triggerResize(150); // overflow → "+2"
      expect(screen.getByRole('button')).toBeInTheDocument();

      triggerResize(500); // wide enough → all fit
      expect(screen.queryByRole('button')).toBeNull();
    });
  });

  describe('overflow popover', () => {
    const setupWithOverflow = () => {
      mockTagWidth(80);
      render(<TagsContainer categories={TAGS} />);
      triggerResize(150);
      return screen.getByRole('button');
    };

    it('sets forcePressed on overflow category when popover opens', () => {
      const overflowButton = setupWithOverflow();

      fireEvent.click(overflowButton);

      expect(
        overflowButton.querySelector('[data-xpath="category"]')?.getAttribute('data-force-pressed'),
      ).toBe('true');
    });

    it('clears forcePressed on overflow category when popover closes', async () => {
      const overflowButton = setupWithOverflow();

      fireEvent.click(overflowButton);
      expect(
        overflowButton.querySelector('[data-xpath="category"]')?.getAttribute('data-force-pressed'),
      ).toBe('true');

      // Close the popover by clicking the backdrop or triggering Esc on the portal
      const presentation = screen.getByRole('presentation');
      fireEvent.keyDown(presentation, { key: 'Escape', keyCode: 27 });

      expect(
        overflowButton.querySelector('[data-xpath="category"]')?.getAttribute('data-force-pressed'),
      ).toBe('false');
    });

    it('opens popover on Enter key press', () => {
      const overflowButton = setupWithOverflow();

      fireEvent.keyDown(overflowButton, { key: 'Enter' });

      expect(
        overflowButton.querySelector('[data-xpath="category"]')?.getAttribute('data-force-pressed'),
      ).toBe('true');
    });

    it('opens popover on Space key press', () => {
      const overflowButton = setupWithOverflow();

      fireEvent.keyDown(overflowButton, { key: ' ' });

      expect(
        overflowButton.querySelector('[data-xpath="category"]')?.getAttribute('data-force-pressed'),
      ).toBe('true');
    });

    it('does not open popover on unrelated key press', () => {
      const overflowButton = setupWithOverflow();

      fireEvent.keyDown(overflowButton, { key: 'Tab' });

      expect(
        overflowButton.querySelector('[data-xpath="category"]')?.getAttribute('data-force-pressed'),
      ).toBe('false');
    });
  });

  describe('roleTags', () => {
    it('renders role tags when roleTags prop is provided', () => {
      render(<TagsContainer categories={[]} roleTags={[BUSINESS_ROLES.ENTREPRENEUR]} />);
      expect(screen.getAllByTestId('role-tag')).toHaveLength(2); // measure layer + visible
    });

    it('renders role tags before category tags', () => {
      render(<TagsContainer categories={[{ id: 1, name: 'Finance' }]} roleTags={[BUSINESS_ROLES.BUSINESS_USER]} />);
      const all = screen.getAllByTestId(/role-tag|category/);
      const firstVisible = all.find((el) => el.closest('[class]'));
      expect(firstVisible?.getAttribute('data-testid')).toBe('role-tag');
    });

    it('shows tags container when only roleTags provided and no categories', () => {
      render(<TagsContainer categories={[]} roleTags={[BUSINESS_ROLES.NATURAL_PERSON]} />);
      expect(screen.getAllByTestId('role-tag').length).toBeGreaterThan(0);
    });

    it('renders multiple role tags', () => {
      render(<TagsContainer
        categories={[]}
        roleTags={[BUSINESS_ROLES.ENTREPRENEUR, BUSINESS_ROLES.BUSINESS_USER]}
      />);
      // 2 in measure layer + 2 visible = 4
      expect(screen.getAllByTestId('role-tag')).toHaveLength(4);
    });
  });

  describe('cleanup', () => {
    it('disconnects ResizeObserver on unmount', () => {
      const { unmount } = render(<TagsContainer categories={TAGS} />);
      unmount();
      expect(mockDisconnect).toHaveBeenCalledTimes(1);
    });
  });
});
