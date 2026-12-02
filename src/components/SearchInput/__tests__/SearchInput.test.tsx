import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { portalRender, screen, fireEvent } from '#shared/utils/testUtils';
import SearchInput from '../SearchInput';

const hoisted = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  isPreviewEnabledMock: vi.fn(() => false),
}));

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  const t = (key: string) => key;
  return {
    ...actual,
    useTranslation: () => ({ t }),
  };
});

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useNavigate: () => hoisted.navigateMock };
});

vi.mock('utils/previewMode', async (importOriginal) => {
  const actual = await importOriginal<typeof import('utils/previewMode')>();
  return { ...actual, isPreviewEnabled: hoisted.isPreviewEnabledMock };
});

const getInput = () => screen.getByRole('textbox') as HTMLInputElement;
const getSearchButton = () => screen.getByRole('button', { name: 'searchInput.searchButton' });

describe('SearchInput (portal)', () => {
  beforeEach(() => {
    hoisted.navigateMock.mockReset();
    hoisted.isPreviewEnabledMock.mockReturnValue(false);
  });

  const renderComponent = (props: Partial<React.ComponentProps<typeof SearchInput>> = {}) => portalRender(
    <SearchInput {...props} />,
  );

  it('renders the search input', () => {
    renderComponent();
    expect(getInput()).toBeInTheDocument();
  });

  it('shows Search button when input is focused', () => {
    renderComponent();
    fireEvent.focus(getInput());
    expect(getSearchButton()).toBeInTheDocument();
  });

  it('shows clear button when input has text', () => {
    renderComponent();
    fireEvent.change(getInput(), { target: { value: 'hello' } });
    const buttons = screen.getAllByRole('button');
    const clearButton = buttons.find((btn) => btn.classList.contains('MuiIconButton-root'));
    expect(clearButton).toBeTruthy();
  });

  it('clears input when clear button is clicked', () => {
    renderComponent();
    fireEvent.change(getInput(), { target: { value: 'hello' } });
    const buttons = screen.getAllByRole('button');
    const clearButton = buttons.find((btn) => btn.classList.contains('MuiIconButton-root'));
    fireEvent.click(clearButton!);
    expect(getInput().value).toBe('');
  });

  it('navigates to /search with valid input on Search button click', () => {
    renderComponent();
    fireEvent.focus(getInput());
    fireEvent.change(getInput(), { target: { value: 'hello world' } });
    fireEvent.click(getSearchButton());
    expect(hoisted.navigateMock).toHaveBeenCalledWith('/search?q=hello%20world');
  });

  it('navigates to /search on Enter key', () => {
    renderComponent();
    fireEvent.change(getInput(), { target: { value: 'test query' } });
    fireEvent.keyDown(getInput(), { key: 'Enter' });
    expect(hoisted.navigateMock).toHaveBeenCalledWith('/search?q=test%20query');
  });

  it('shows validation error when input has fewer than 3 characters', () => {
    renderComponent();
    fireEvent.focus(getInput());
    fireEvent.change(getInput(), { target: { value: 'ab' } });
    fireEvent.click(getSearchButton());
    expect(screen.getByText('searchInput.validationMinLength')).toBeInTheDocument();
    expect(hoisted.navigateMock).not.toHaveBeenCalled();
  });

  it('shows validation error for input with only spaces', () => {
    renderComponent();
    fireEvent.focus(getInput());
    fireEvent.change(getInput(), { target: { value: '   ' } });
    fireEvent.click(getSearchButton());
    expect(screen.getByText('searchInput.validationMinLength')).toBeInTheDocument();
    expect(hoisted.navigateMock).not.toHaveBeenCalled();
  });

  it('trims leading and trailing spaces before validation and navigation', () => {
    renderComponent();
    fireEvent.change(getInput(), { target: { value: '  hello  ' } });
    fireEvent.keyDown(getInput(), { key: 'Enter' });
    expect(hoisted.navigateMock).toHaveBeenCalledWith('/search?q=hello');
  });

  it('collapses multiple consecutive spaces into one', () => {
    renderComponent();
    fireEvent.change(getInput(), { target: { value: 'a   b   c' } });
    fireEvent.keyDown(getInput(), { key: 'Enter' });
    expect(hoisted.navigateMock).toHaveBeenCalledWith('/search?q=a%20b%20c');
  });

  it('clears validation error when user types', () => {
    renderComponent();
    fireEvent.focus(getInput());
    fireEvent.change(getInput(), { target: { value: 'ab' } });
    fireEvent.click(getSearchButton());
    expect(screen.getByText('searchInput.validationMinLength')).toBeInTheDocument();

    fireEvent.change(getInput(), { target: { value: 'abc' } });
    expect(screen.queryByText('searchInput.validationMinLength')).toBeNull();
  });

  it('calls onCancel after successful navigation', () => {
    const onCancel = vi.fn();
    renderComponent({ onCancel });
    fireEvent.change(getInput(), { target: { value: 'test' } });
    fireEvent.keyDown(getInput(), { key: 'Enter' });
    expect(hoisted.navigateMock).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalled();
  });

  it('does not call onCancel when validation fails', () => {
    const onCancel = vi.fn();
    renderComponent({ onCancel });
    fireEvent.focus(getInput());
    fireEvent.change(getInput(), { target: { value: 'ab' } });
    fireEvent.click(getSearchButton());
    expect(onCancel).not.toHaveBeenCalled();
  });
  it('does not navigate on Search button click in preview mode', () => {
    hoisted.isPreviewEnabledMock.mockReturnValue(true);
    renderComponent();
    fireEvent.focus(getInput());
    fireEvent.change(getInput(), { target: { value: 'hello world' } });
    fireEvent.click(getSearchButton());
    expect(hoisted.navigateMock).not.toHaveBeenCalled();
  });

  it('does not navigate on Enter key in preview mode', () => {
    hoisted.isPreviewEnabledMock.mockReturnValue(true);
    renderComponent();
    fireEvent.change(getInput(), { target: { value: 'test query' } });
    fireEvent.keyDown(getInput(), { key: 'Enter' });
    expect(hoisted.navigateMock).not.toHaveBeenCalled();
  });

  it('does not call onSubmit in preview mode', () => {
    hoisted.isPreviewEnabledMock.mockReturnValue(true);
    const onSubmit = vi.fn();
    renderComponent({ onSubmit });
    fireEvent.change(getInput(), { target: { value: 'test query' } });
    fireEvent.keyDown(getInput(), { key: 'Enter' });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
