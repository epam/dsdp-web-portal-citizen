import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import { X_PATH } from 'constants/xPath';
import LeaderCard from '../LeaderCard';

const leader = {
  id: 1,
  name: 'Jane Doe',
  role: 'Head of Testing',
  photo: { url: 'https://example.com/leader.png', alternativeText: 'Jane' },
};

describe('LeaderCard', () => {
  it('renders the photo, name and role', () => {
    render(<LeaderCard leader={leader} />);

    expect(screen.getByRole('img', { name: 'Jane' })).toHaveAttribute('src', 'https://example.com/leader.png');
    expect(screen.getByText('Jane')).toBeInTheDocument();
    expect(screen.getByText('Doe')).toBeInTheDocument();
    expect(screen.getByText('Head of Testing')).toBeInTheDocument();
    expect(screen.queryByTestId(X_PATH.leaderPhotoPlaceholder)).not.toBeInTheDocument();
  });

  it('shows the placeholder when the leader has no photo', () => {
    render(<LeaderCard leader={{ ...leader, photo: null }} />);

    expect(screen.getByTestId(X_PATH.leaderPhotoPlaceholder)).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
