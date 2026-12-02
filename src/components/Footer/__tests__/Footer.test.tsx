import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { MemoryRouter } from 'react-router';
import { render, screen } from '#shared/utils/testUtils';
import { useDispatch, useSelector } from 'react-redux';
import { FooterData } from 'api/cms';
import {
  getFooterRequest, selectFooterData,
} from 'store/cmsContent';
import { ERROR_TYPE } from '#shared/types/common';
import Footer from '../Footer';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s, i18n: { language: 'en' } }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('../Footer.styles', () => ({ default: () => ({}) }));
vi.mock('../SocialIcons', () => ({ default: () => <div data-xpath="social-icons" /> }));

const mockFooterData: FooterData = {
  id: 1,
  documentId: 'footer-1',
  navigationGroups: [
    {
      id: 1,
      title: 'Services',
      items: [
        {
          id: 11, label: 'Starting a business', link: '/services/start', isExternal: false,
        },
        {
          id: 12, label: 'External service', link: 'https://external.com', isExternal: true,
        },
      ],
    },
    {
      id: 2,
      title: 'Resources',
      items: [
        {
          id: 21, label: 'Guides', link: '/guides', isExternal: false,
        },
      ],
    },
  ],
  copyrightText: '2020 Citizen Portal. All rights reserved.',
};

const mockSelectors = (footerData: unknown) => {
  vi.mocked(useSelector).mockImplementation((selector: unknown) => (
    selector === selectFooterData ? footerData : null
  ));
};

describe('Footer', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.mocked(useSelector).mockReset();
    vi.mocked(useDispatch).mockReturnValue(dispatchMock);
    dispatchMock.mockClear();
  });

  it('loads CMS content in notification mode when requested by the cabinet layout', () => {
    mockSelectors(null);

    render(<MemoryRouter><Footer errorMode={ERROR_TYPE.NOTIFICATION} /></MemoryRouter>);

    expect(dispatchMock).toHaveBeenCalledWith(getFooterRequest(ERROR_TYPE.NOTIFICATION));
  });

  it('renders correctly with no CMS data', () => {
    mockSelectors(null);

    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByTestId('social-icons')).toBeInTheDocument();
    expect(screen.getByText(`${new Date().getFullYear()} footer.copyright`)).toBeInTheDocument();
  });

  it('renders navigation groups and copyright from CMS data', () => {
    mockSelectors(mockFooterData);

    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getByText('Starting a business')).toBeInTheDocument();
    expect(screen.getByText('Resources')).toBeInTheDocument();
    expect(screen.getByText('Guides')).toBeInTheDocument();
    expect(screen.getByText(`${new Date().getFullYear()} Citizen Portal. All rights reserved.`)).toBeInTheDocument();
  });

  it('opens external links in a new tab and keeps internal links in the app', () => {
    mockSelectors(mockFooterData);

    render(<MemoryRouter><Footer /></MemoryRouter>);

    const external = screen.getByText('External service').closest('a');
    expect(external).toHaveAttribute('href', 'https://external.com');
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noreferrer');

    const internal = screen.getByText('Starting a business').closest('a');
    expect(internal).toHaveAttribute('href', '/services/start');
    expect(internal).not.toHaveAttribute('target');
  });

  it('renders social icons from the footer social links', () => {
    mockSelectors({
      ...mockFooterData,
      socialLinks: [{
        id: 41, label: 'Facebook', link: 'https://facebook.com', icon: { url: '/icons/facebook.svg', alt: null },
      }],
    });

    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByTestId('social-icons')).toBeInTheDocument();
  });
});
