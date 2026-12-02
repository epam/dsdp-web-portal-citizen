import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { within } from '@testing-library/react';
import { useMediaQuery } from '@material-ui/core';
import type { ServiceCategory } from 'api/cms';
import FilterBar, { FilterBarProps } from '../FilterBar';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
  initReactI18next: { init: vi.fn(), type: '3rdParty' },
}));

vi.mock('@material-ui/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@material-ui/core')>();
  return { ...actual, useMediaQuery: vi.fn() };
});

vi.mock('#web-components/components/DropdownMenu', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      triggerElement, children,
    }: { triggerElement: React.ReactNode; children: React.ReactNode }) => (
      ReactModule.createElement('div', { 'data-xpath': 'dropdown-menu' }, [triggerElement, children])
    ),
  };
});

vi.mock('#web-components/components/BottomSheet', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      open, onToggleDrawer, children,
    }: { open: boolean; onToggleDrawer?: (open: boolean) => void; children: React.ReactNode }) => (
      open
        ? ReactModule.createElement(
          'div',
          { 'data-xpath': 'bottom-sheet' },
          [
            ReactModule.createElement('button', {
              key: 'close-sheet', type: 'button', onClick: () => onToggleDrawer?.(false),
            }, 'close-sheet'),
            children,
          ],
        )
        : null
    ),
  };
});

vi.mock('#web-components/components/MenuList', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({ children }: { children: React.ReactNode }) => (
      ReactModule.createElement('div', { 'data-xpath': 'menu-list' }, children)
    ),
  };
});

vi.mock('#web-components/components/MenuList/components/MenuItem', async () => {
  const ReactModule = await vi.importActual<typeof React>('react');
  return {
    default: ({
      children, selected, onClick,
    }: { children: React.ReactNode; selected?: boolean; onClick?: () => void }) => (
      ReactModule.createElement('button', {
        type: 'button', 'data-selected': String(!!selected), onClick,
      }, children)
    ),
  };
});

const useMediaQueryMock = vi.mocked(useMediaQuery);

const buildCategory = (overrides: Partial<ServiceCategory> = {}): ServiceCategory => ({
  id: 1,
  documentId: 'cat-1',
  name: 'Health',
  image: null,
  services: null,
  ...overrides,
});

const renderFilterBar = (overrides: Partial<FilterBarProps> = {}) => {
  const onTypeChange = vi.fn();
  const onCategoryChange = vi.fn();
  const onPublishedChange = vi.fn();
  render(
    <FilterBar
      type="all"
      category={null}
      categoryOptions={[]}
      published="all"
      onTypeChange={onTypeChange}
      onCategoryChange={onCategoryChange}
      onPublishedChange={onPublishedChange}
      {...overrides}
    />,
  );
  return { onTypeChange, onCategoryChange, onPublishedChange };
};

describe('FilterBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false);
  });

  describe('desktop', () => {
    it('renders dropdown menus for type, category and published options', () => {
      renderFilterBar();
      expect(screen.getByRole('button', { name: 'searchPage.filters.type.service' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'searchPage.filters.categoriesTitle' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'searchPage.filters.published.month' })).toBeInTheDocument();
    });

    it('calls onTypeChange when a type option is clicked', () => {
      const { onTypeChange } = renderFilterBar();
      fireEvent.click(screen.getByRole('button', { name: 'searchPage.filters.type.guide' }));
      expect(onTypeChange).toHaveBeenCalledWith('guide');
    });

    it('calls onPublishedChange when a published option is clicked', () => {
      const { onPublishedChange } = renderFilterBar();
      fireEvent.click(screen.getByRole('button', { name: 'searchPage.filters.published.year' }));
      expect(onPublishedChange).toHaveBeenCalledWith('year');
    });

    it('calls onCategoryChange with null when the reset category option is clicked', () => {
      const { onCategoryChange } = renderFilterBar({ category: 'Health', categoryOptions: [buildCategory()] });
      fireEvent.click(screen.getByRole('button', { name: 'searchPage.filters.categoriesTitle' }));
      expect(onCategoryChange).toHaveBeenCalledWith(null);
    });

    it('renders provided category options and calls onCategoryChange with the selected name', () => {
      const { onCategoryChange } = renderFilterBar({ categoryOptions: [buildCategory({ name: 'Health' })] });
      fireEvent.click(screen.getByRole('button', { name: 'Health' }));
      expect(onCategoryChange).toHaveBeenCalledWith('Health');
    });

    it('marks the current type option as selected', () => {
      renderFilterBar({ type: 'guide' });
      const guideOption = screen.getByRole('button', { name: 'searchPage.filters.type.guide' });
      const allOption = screen.getByRole('button', { name: 'searchPage.filters.type.all' });
      expect(guideOption).toHaveAttribute('data-selected', 'true');
      expect(allOption).toHaveAttribute('data-selected', 'false');
    });

    it('marks the current published option as selected', () => {
      renderFilterBar({ published: 'week' });
      const weekOption = screen.getByRole('button', { name: 'searchPage.filters.published.week' });
      expect(weekOption).toHaveAttribute('data-selected', 'true');
    });

    it('marks the current category option as selected', () => {
      renderFilterBar({ category: 'Health', categoryOptions: [buildCategory({ name: 'Health' })] });
      const healthOption = screen.getByRole('button', { name: 'Health' });
      const resetOption = screen.getByRole('button', { name: 'searchPage.filters.categoriesTitle' });
      expect(healthOption).toHaveAttribute('data-selected', 'true');
      expect(resetOption).toHaveAttribute('data-selected', 'false');
    });

    it('does not render a bottom sheet on desktop', () => {
      renderFilterBar();
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });
  });

  describe('mobile', () => {
    beforeEach(() => {
      useMediaQueryMock.mockReturnValue(true);
    });

    it('renders three triggers and no open bottom sheet initially', () => {
      renderFilterBar();
      expect(screen.getAllByRole('button')).toHaveLength(3);
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('opens the type bottom sheet, calls onTypeChange and closes the sheet on selection', () => {
      const { onTypeChange } = renderFilterBar();
      const [typeTrigger] = screen.getAllByRole('button');
      fireEvent.click(typeTrigger);
      const sheet = screen.getByTestId('bottom-sheet');
      fireEvent.click(within(sheet).getByRole('button', { name: 'searchPage.filters.type.service' }));
      expect(onTypeChange).toHaveBeenCalledWith('service');
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('opens the category bottom sheet and calls onCategoryChange with a category name', () => {
      const { onCategoryChange } = renderFilterBar({ categoryOptions: [buildCategory({ name: 'Health' })] });
      const [, categoryTrigger] = screen.getAllByRole('button');
      fireEvent.click(categoryTrigger);
      const sheet = screen.getByTestId('bottom-sheet');
      fireEvent.click(within(sheet).getByRole('button', { name: 'Health' }));
      expect(onCategoryChange).toHaveBeenCalledWith('Health');
    });

    it('calls onCategoryChange with null when the reset item is selected in the category sheet', () => {
      const { onCategoryChange } = renderFilterBar({
        category: 'Health',
        categoryOptions: [buildCategory({ name: 'Health' })],
      });
      const [, categoryTrigger] = screen.getAllByRole('button');
      fireEvent.click(categoryTrigger);
      const sheet = screen.getByTestId('bottom-sheet');
      fireEvent.click(within(sheet).getByRole('button', { name: 'searchPage.filters.categoriesTitle' }));
      expect(onCategoryChange).toHaveBeenCalledWith(null);
    });

    it('opens the published bottom sheet and calls onPublishedChange on selection', () => {
      const { onPublishedChange } = renderFilterBar();
      const [, , publishedTrigger] = screen.getAllByRole('button');
      fireEvent.click(publishedTrigger);
      const sheet = screen.getByTestId('bottom-sheet');
      fireEvent.click(within(sheet).getByRole('button', { name: 'searchPage.filters.published.month' }));
      expect(onPublishedChange).toHaveBeenCalledWith('month');
    });

    it('opens a sheet when the trigger receives an Enter keydown', () => {
      renderFilterBar();
      const [typeTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(typeTrigger, { key: 'Enter' });
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
    });

    it('opens a sheet when the trigger receives a Space keydown', () => {
      renderFilterBar();
      const [typeTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(typeTrigger, { key: ' ' });
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
    });

    it('opens the category sheet when its trigger receives an Enter keydown', () => {
      renderFilterBar();
      const [, categoryTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(categoryTrigger, { key: 'Enter' });
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
    });

    it('opens the published sheet when its trigger receives a Space keydown', () => {
      renderFilterBar();
      const [, , publishedTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(publishedTrigger, { key: ' ' });
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
    });

    it('does not open the category sheet on an unrelated keydown', () => {
      renderFilterBar();
      const [, categoryTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(categoryTrigger, { key: 'Tab' });
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('does not open the published sheet on an unrelated keydown', () => {
      renderFilterBar();
      const [, , publishedTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(publishedTrigger, { key: 'Tab' });
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('does not open a sheet on an unrelated keydown', () => {
      renderFilterBar();
      const [typeTrigger] = screen.getAllByRole('button');
      fireEvent.keyDown(typeTrigger, { key: 'Tab' });
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('closes the open sheet when the drawer reports closed', () => {
      renderFilterBar();
      const [typeTrigger] = screen.getAllByRole('button');
      fireEvent.click(typeTrigger);
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
      fireEvent.click(screen.getByText('close-sheet'));
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('closes the category sheet when the drawer reports closed', () => {
      renderFilterBar();
      const [, categoryTrigger] = screen.getAllByRole('button');
      fireEvent.click(categoryTrigger);
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
      fireEvent.click(screen.getByText('close-sheet'));
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });

    it('closes the published sheet when the drawer reports closed', () => {
      renderFilterBar();
      const [, , publishedTrigger] = screen.getAllByRole('button');
      fireEvent.click(publishedTrigger);
      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument();
      fireEvent.click(screen.getByText('close-sheet'));
      expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    });
  });
});
