import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import FeedbackSection from '../FeedbackSection';

const feedbackSection = {
  id: 1,
  title: 'Give Feedback',
  email: 'feedback@example.gov',
};

describe('FeedbackSection', () => {
  it('renders title and email', () => {
    render(<FeedbackSection feedbackSection={feedbackSection} />);
    expect(screen.getByText('Give Feedback')).toBeInTheDocument();
    expect(screen.getByText('feedback@example.gov')).toBeInTheDocument();
  });

  it('renders email as mailto link', () => {
    render(<FeedbackSection feedbackSection={feedbackSection} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', 'mailto:feedback@example.gov');
  });
});
