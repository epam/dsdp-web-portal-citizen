import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import MyDataSidebar from '../MyDataSidebar';

const sidebar = {
  ctaButton: 'View My Data',
  ctaButtonDescription: 'Access your personal information',
};

describe('MyDataSidebar', () => {
  it('renders CTA button label', () => {
    render(<MyDataSidebar sidebar={sidebar} onViewMyDataClick={vi.fn()} />);
    expect(screen.getByText('View My Data')).toBeInTheDocument();
  });

  it('renders CTA button description', () => {
    render(<MyDataSidebar sidebar={sidebar} onViewMyDataClick={vi.fn()} />);
    expect(screen.getByText('Access your personal information')).toBeInTheDocument();
  });

  it('calls onViewMyDataClick when button is clicked', () => {
    const onClick = vi.fn();
    render(<MyDataSidebar sidebar={sidebar} onViewMyDataClick={onClick} />);
    fireEvent.click(screen.getByText('View My Data'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not render button when ctaButton is null', () => {
    render(<MyDataSidebar sidebar={{ ...sidebar, ctaButton: null }} onViewMyDataClick={vi.fn()} />);
    expect(screen.queryByText('View My Data')).toBeNull();
  });

  it('does not render description when ctaButtonDescription is null', () => {
    render(
      <MyDataSidebar
        sidebar={{ ...sidebar, ctaButtonDescription: null }}
        onViewMyDataClick={vi.fn()}
      />,
    );
    expect(screen.queryByText('Access your personal information')).toBeNull();
  });
});
