import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import Pagination from '../Pagination';

vi.mock('../Pagination.styles', () => ({ default: () => ({}) }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      if (options?.page !== undefined) return `Page ${options.page}`;
      return key;
    },
  }),
}));

describe('Pagination', () => {
  const onPageChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null when pageCount is 1', () => {
    const { container } = render(
      <Pagination page={1} pageCount={1} onPageChange={onPageChange} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders page buttons for small page count', () => {
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByLabelText('Page 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Page 2')).toBeInTheDocument();
    expect(screen.getByLabelText('Page 3')).toBeInTheDocument();
  });

  it('marks current page as active with aria-current', () => {
    render(<Pagination page={2} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByLabelText('Page 2')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Page 1')).not.toHaveAttribute('aria-current');
  });

  it('calls onPageChange with correct page when page button is clicked', () => {
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByLabelText('Page 2'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('does not call onPageChange when clicking the active page', () => {
    render(<Pagination page={2} pageCount={3} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByLabelText('Page 2'));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('disables first/prev buttons on first page', () => {
    render(<Pagination page={1} pageCount={5} onPageChange={onPageChange} />);
    expect(screen.getByLabelText('pagination.firstPage')).toBeDisabled();
    expect(screen.getByLabelText('pagination.previousPage')).toBeDisabled();
  });

  it('disables last/next buttons on last page', () => {
    render(<Pagination page={5} pageCount={5} onPageChange={onPageChange} />);
    expect(screen.getByLabelText('pagination.lastPage')).toBeDisabled();
    expect(screen.getByLabelText('pagination.nextPage')).toBeDisabled();
  });

  it('calls onPageChange(1) when first button is clicked', () => {
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByLabelText('pagination.firstPage'));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('calls onPageChange(pageCount) when last button is clicked', () => {
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByLabelText('pagination.lastPage'));
    expect(onPageChange).toHaveBeenCalledWith(5);
  });

  it('calls onPageChange(page - 1) when prev button is clicked', () => {
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByLabelText('pagination.previousPage'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange(page + 1) when next button is clicked', () => {
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByLabelText('pagination.nextPage'));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('renders ellipsis for large page count when on first pages', () => {
    render(<Pagination page={1} pageCount={10} onPageChange={onPageChange} />);
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByLabelText('Page 10')).toBeInTheDocument();
  });

  it('renders ellipsis on both sides when on middle page with large count', () => {
    render(<Pagination page={6} pageCount={12} onPageChange={onPageChange} />);
    expect(screen.getAllByText('...')).toHaveLength(2);
    expect(screen.getByLabelText('Page 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Page 12')).toBeInTheDocument();
  });
});
