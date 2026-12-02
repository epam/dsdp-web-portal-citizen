import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { selectHeader } from 'store/cmsContent';
import GovernmentBanner from '../GovernmentBanner';

vi.mock('../GovernmentBanner.styles', () => ({ default: () => ({}) }));

vi.mock('react-redux', () => ({
  useSelector: (selector: () => unknown) => selector(),
}));

vi.mock('store/cmsContent', () => ({
  selectHeader: vi.fn(() => null),
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: { children: string }) => <div data-xpath="markdown">{children}</div>,
}));

const selectHeaderMock = vi.mocked(selectHeader);

describe('GovernmentBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectHeaderMock.mockReturnValue(null);
  });

  it('renders nothing when header data is absent', () => {
    const { container } = render(<GovernmentBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders coat of arms and official text', () => {
    selectHeaderMock.mockReturnValue({
      coatOfArms: { url: '/uploads/coat.png', alt: 'Coat of arms' },
      officialText: 'Official government website',
    });
    render(<GovernmentBanner />);
    expect(screen.getByAltText('Coat of arms')).toBeInTheDocument();
    expect(screen.getByText('Official government website')).toBeInTheDocument();
  });

  it('renders coat of arms with empty alt fallback', () => {
    selectHeaderMock.mockReturnValue({
      coatOfArms: { url: '/uploads/coat.png', alt: null },
    });
    render(<GovernmentBanner />);
    expect(screen.getByAltText('')).toBeInTheDocument();
  });

  it('skips the coat of arms image when url is missing', () => {
    selectHeaderMock.mockReturnValue({ officialText: 'Text only' });
    render(<GovernmentBanner />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders identify label as an external link when url is provided', () => {
    selectHeaderMock.mockReturnValue({
      identifyLinkLabel: 'How to verify',
      identifyLinkUrl: 'https://gov.example.com/verify',
    });
    render(<GovernmentBanner />);
    const link = screen.getByText('How to verify').closest('a');
    expect(link).toHaveAttribute('href', 'https://gov.example.com/verify');
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders identify label as a toggle button when url is missing', () => {
    selectHeaderMock.mockReturnValue({
      identifyLinkLabel: 'How to verify',
      identifyLeftColumnContent: 'Left content',
    });
    render(<GovernmentBanner />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Left content')).not.toBeInTheDocument();
  });

  it('expands and collapses content on toggle click', () => {
    selectHeaderMock.mockReturnValue({
      identifyLinkLabel: 'How to verify',
      identifyLeftColumnContent: 'Left content',
      identifyRightColumnContent: 'Right content',
    });
    render(<GovernmentBanner />);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Left content')).toBeInTheDocument();
    expect(screen.getByText('Right content')).toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Left content')).not.toBeInTheDocument();
  });

  it('renders column icons with alt fallbacks when expanded', () => {
    selectHeaderMock.mockReturnValue({
      identifyLinkLabel: 'How to verify',
      identifyLeftColumnIcon: { url: '/uploads/left.png', alt: 'Left icon' },
      identifyLeftColumnContent: 'Left content',
      identifyRightColumnIcon: { url: '/uploads/right.png', alt: null },
      identifyRightColumnContent: 'Right content',
    });
    render(<GovernmentBanner />);
    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByAltText('Left icon')).toBeInTheDocument();
    expect(screen.getByAltText('')).toBeInTheDocument();
  });

  it('renders only the right column when left column is empty', () => {
    selectHeaderMock.mockReturnValue({
      identifyLinkLabel: 'How to verify',
      identifyRightColumnContent: 'Right content',
    });
    render(<GovernmentBanner />);
    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByText('Right content')).toBeInTheDocument();
    expect(screen.getAllByTestId('markdown')).toHaveLength(1);
  });

  it('does not expand content when both columns are empty', () => {
    selectHeaderMock.mockReturnValue({
      identifyLinkLabel: 'How to verify',
    });
    render(<GovernmentBanner />);
    fireEvent.click(screen.getByRole('button'));

    expect(screen.queryByTestId('markdown')).not.toBeInTheDocument();
  });
});
