import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import GuideCard from '../GuideCard';

vi.mock('components/TagsContainer', () => ({
  default: ({ categories }: any) => (
    <div data-xpath="categories">
      {categories.map((c: any) => <span key={c.id}>{c.name}</span>)}
    </div>
  ),
}));

vi.mock('react-i18next', async (importOriginal) => {
  const i18nReact: typeof import('react-i18next') = await importOriginal();
  const t = (str: string) => str;
  return {
    ...i18nReact,
    useTranslation: () => ({
      t,
      i18n: {
        getResourceBundle: vi.fn(() => ({})),
        getFixedT: vi.fn(() => t),
        language: 'en',
        options: { nsSeparator: ':' },
        t,
      },
    }),
  };
});

describe('GuideCard', () => {
  const defaultProps = {
    title: 'Test Guide',
    timeToRead: 5,
    categories: [
      { id: 1, documentId: 'doc-1', name: 'Tag 1' },
      { id: 2, documentId: 'doc-2', name: 'Tag 2' },
    ],
    onActionClick: vi.fn(),
  };

  it('renders correctly with all props', () => {
    render(<GuideCard {...defaultProps} />);
    expect(screen.getByText('Test Guide')).toBeInTheDocument();
    expect(screen.getByText('guidesList.readTime')).toBeInTheDocument();
    expect(screen.getByText('Tag 1')).toBeInTheDocument();
    expect(screen.getByText('Tag 2')).toBeInTheDocument();
  });

  it('renders article icon by default', () => {
    const { container } = render(<GuideCard {...defaultProps} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('calls onActionClick when clicked', () => {
    const onActionClick = vi.fn();
    const { container } = render(<GuideCard {...defaultProps} onActionClick={onActionClick} />);
    fireEvent.click(container.firstChild!);
    expect(onActionClick).toHaveBeenCalled();
  });

  it('does not render read time if not provided', () => {
    render(<GuideCard {...defaultProps} timeToRead={undefined} />);
    // guidesList.readTime might be translated to something with 'read'
    expect(screen.queryByText(/read/i)).toBeNull();
  });
});
