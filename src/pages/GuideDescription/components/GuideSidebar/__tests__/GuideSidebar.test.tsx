import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import GuideSidebar from '../GuideSidebar';

const navigateMock = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useNavigate: () => navigateMock };
});

vi.mock('constants/routes', () => ({
  ROUTES: {
    SERVICE_DESCRIPTION: '/services/:serviceId',
  },
}));

vi.mock('assets/cta-bg.png', () => ({ default: 'mock-cta-bg.png' }));

const tocItems = ['Section A', 'Section B', 'Section C'];

const cta = {
  id: 1,
  title: 'Next Step',
  description: 'Take the next step now',
  buttonLabel: 'Get Started',
  service: { id: 5, documentId: 'svc-doc-1', title: 'Service A' },
};

describe('GuideSidebar', () => {
  let scrollFn: ReturnType<typeof vi.fn>;
  let onScrollToMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    scrollFn = vi.fn();
    onScrollToMock = vi.fn(() => scrollFn);
  });

  describe('TOC', () => {
    it('renders all TOC items', () => {
      render(<GuideSidebar tocItems={tocItems} onScrollTo={onScrollToMock} />);
      expect(screen.getByText('Section A')).toBeInTheDocument();
      expect(screen.getByText('Section B')).toBeInTheDocument();
      expect(screen.getByText('Section C')).toBeInTheDocument();
    });

    it('does not render TOC box when items array is empty', () => {
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} />);
      expect(screen.queryByText('Section A')).not.toBeInTheDocument();
    });

    it('calls onScrollTo with item key and invokes returned fn on click', () => {
      render(<GuideSidebar tocItems={tocItems} onScrollTo={onScrollToMock} />);
      fireEvent.click(screen.getByText('Section B'));
      expect(onScrollToMock).toHaveBeenCalledWith('Section B');
      expect(scrollFn).toHaveBeenCalled();
    });
  });

  describe('CTA', () => {
    it('renders CTA title and description', () => {
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} cta={cta} />);
      expect(screen.getByText('Next Step')).toBeInTheDocument();
      expect(screen.getByText('Take the next step now')).toBeInTheDocument();
    });

    it('renders CTA button label', () => {
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} cta={cta} />);
      expect(screen.getByText('Get Started')).toBeInTheDocument();
    });

    it('does not render CTA when prop is not provided', () => {
      render(<GuideSidebar tocItems={tocItems} onScrollTo={onScrollToMock} />);
      expect(screen.queryByText('Next Step')).not.toBeInTheDocument();
    });

    it('navigates to service page on button click when service is set', () => {
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} cta={cta} />);
      fireEvent.click(screen.getByText('Get Started'));
      expect(navigateMock).toHaveBeenCalledWith('/services/svc-doc-1');
    });

    it('does not navigate when CTA service is null', () => {
      const ctaNoService = { ...cta, service: null };
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} cta={ctaNoService} />);
      fireEvent.click(screen.getByText('Get Started'));
      expect(navigateMock).not.toHaveBeenCalled();
    });

    it('does not render button when buttonLabel is empty', () => {
      const ctaNoButton = { ...cta, buttonLabel: '' };
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} cta={ctaNoButton} />);
      expect(screen.queryByText('Get Started')).not.toBeInTheDocument();
    });

    it('does not render description when empty', () => {
      const ctaNoDesc = { ...cta, description: '' };
      render(<GuideSidebar tocItems={[]} onScrollTo={onScrollToMock} cta={ctaNoDesc} />);
      expect(screen.queryByText('Take the next step now')).not.toBeInTheDocument();
    });
  });
});
