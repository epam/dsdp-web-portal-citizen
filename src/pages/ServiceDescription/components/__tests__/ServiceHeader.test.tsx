import React from 'react';
import {
  vi, describe, test, expect,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import ServiceHeader from '../ServiceHeader/ServiceHeader';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock('constants/routes', () => ({
  ROUTES: { HOME: '/', SERVICE_CATALOG: '/services' },
}));

vi.mock('components/EntityBreadcrumbs', () => ({
  default: ({ items }: { items: Array<{ label: string; path?: string }> }) => (
    <nav data-xpath="breadcrumbs">
      {items.map((item) => <span key={item.label}>{item.label}</span>)}
    </nav>
  ),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children, variant }: any) => <span data-variant={variant}>{children}</span>,
}));

describe('ServiceHeader', () => {
  test('renders breadcrumbs with home, services and service title', () => {
    render(<ServiceHeader serviceDescription={{ title: 'My Service' } as any} />);

    const breadcrumbs = screen.getByTestId('breadcrumbs');
    expect(breadcrumbs).toBeTruthy();
    expect(screen.getByText('components:breadcrumbs.homePage')).toBeTruthy();
    expect(screen.getByText('components:breadcrumbs.services')).toBeTruthy();
  });

  test('renders service title as h1 heading', () => {
    render(<ServiceHeader serviceDescription={{ title: 'Test Title' } as any} />);

    const heading = screen.getByText('Test Title', { selector: '[data-variant="h1"]' });
    expect(heading).toBeTruthy();
  });

  test('does not render title heading when serviceDescription is null', () => {
    const { container } = render(<ServiceHeader serviceDescription={null} />);

    expect(container.querySelector('[data-variant="h1"]')).toBeNull();
    expect(screen.getByTestId('breadcrumbs')).toBeTruthy();
  });
});
