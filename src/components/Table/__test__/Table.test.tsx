/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import Table from '../Table';

vi.mock('#web-components/components/Table', () => ({
  default: ({
    list, emptyPlaceholder, pagination,
  }: { list: any[]; emptyPlaceholder: string; pagination: any }) => (
    <div data-xpath="table-root">
      <div data-xpath="list-length">{list.length}</div>
      <div data-xpath="empty-placeholder">{emptyPlaceholder}</div>
      {pagination && <div data-xpath="pagination-label">{pagination.labelRowsPerPage}</div>}
      {pagination && (
        <div data-xpath="displayed-rows">
          {pagination.getDisplayedRowsLabel({ from: 1, to: 10, count: 100 })}
        </div>
      )}
    </div>
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (s: string, params?: { count: number }) => (params ? `${s}:${params.count}` : s),
    i18n: { language: 'en' },
  }),
}));

describe('Table', () => {
  const columnDefinitions = [] as unknown[];
  const list = [{ id: '1' }] as unknown[];

  it('renders correctly', () => {
    render(
      <Table
        columnDefinitions={columnDefinitions}
        list={list}
        order="asc"
        orderField="id"
      />,
    );

    expect(screen.getByTestId('table-root')).toBeInTheDocument();
    expect(screen.getByTestId('list-length')).toHaveTextContent('1');
    expect(screen.getByTestId('empty-placeholder')).toHaveTextContent('table.emptyPlaceholder');
  });

  it('renders pagination labels', () => {
    render(
      <Table
        columnDefinitions={columnDefinitions}
        list={list}
        order="asc"
        orderField="id"
        pagination={{ page: 0, rowsPerPage: 10, totalItems: 100 }}
      />,
    );

    expect(screen.getByTestId('pagination-label')).toHaveTextContent('table.perPage');
    expect(screen.getByTestId('displayed-rows')).toHaveTextContent('table.pagination:100');
  });
});
