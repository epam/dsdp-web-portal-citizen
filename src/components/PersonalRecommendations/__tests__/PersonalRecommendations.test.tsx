import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import PersonalRecommendations from '../PersonalRecommendations';

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('#web-components/components/Button', () => ({
  default: ({ children }: any) => <button>{children}</button>,
  ButtonVariants: { secondary: 'secondary' },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s }),
}));

describe('PersonalRecommendations', () => {
  it('renders correctly', () => {
    render(<PersonalRecommendations />);

    expect(screen.getByText('personalRecommendations.header')).toBeInTheDocument();
    expect(screen.getByText('personalRecommendations.description')).toBeInTheDocument();
    expect(screen.getByText('personalRecommendations.buttonCaption')).toBeInTheDocument();
  });
});
