import React from 'react';
import {
  vi, describe, test, expect,
} from 'vitest';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import ApplicationProcessSection from '../ApplicationProcessSection/ApplicationProcessSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <span>{children}</span>,
}));

vi.mock('#web-components/components/Button', () => ({
  default: ({ children, onClick }: any) => <button type="button" onClick={onClick}>{children}</button>,
  ButtonVariants: { text: 'text' },
}));

vi.mock('@phosphor-icons/react', () => ({
  CaretDownIcon: () => <svg />,
  CaretUpIcon: () => <svg />,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: any) => <div data-xpath="markdown">{children}</div>,
}));

const makeStep = (id: number, title: string, details: string | null = null) => ({ id, title, details });

describe('ApplicationProcessSection', () => {
  test('renders title and description', () => {
    render(
      <ApplicationProcessSection
        title="Process Title"
        description="Process description"
        steps={[makeStep(1, 'Step One')]}
      />,
    );

    expect(screen.getByText('Process Title')).toBeTruthy();
    expect(screen.getByTestId('markdown')).toHaveTextContent('Process description');
  });

  test('does not render description element when empty', () => {
    render(
      <ApplicationProcessSection
        title="Title"
        description=""
        steps={[]}
      />,
    );

    expect(screen.queryByText('Process description')).toBeNull();
  });

  test('renders zero-padded step numbers, titles and markdown details', () => {
    const steps = [
      makeStep(1, 'Step One', '- Point A\n- Point B'),
      makeStep(2, 'Step Two'),
    ];

    render(
      <ApplicationProcessSection
        title="Title"
        description=""
        steps={steps}
      />,
    );

    expect(screen.getByText('01')).toBeTruthy();
    expect(screen.getByText('02')).toBeTruthy();
    expect(screen.getByText('Step One')).toBeTruthy();
    expect(screen.getByText('Step Two')).toBeTruthy();
    expect(screen.getAllByTestId('markdown')).toHaveLength(1);
    expect(screen.getByTestId('markdown')).toHaveTextContent('Point A');
  });

  test('shows only first 3 steps when more than 3 exist', () => {
    const steps = [1, 2, 3, 4, 5].map((i) => makeStep(i, `Step ${i}`));

    render(
      <ApplicationProcessSection
        title="Title"
        description=""
        steps={steps}
      />,
    );

    expect(screen.getByText('Step 1')).toBeTruthy();
    expect(screen.getByText('Step 3')).toBeTruthy();
    expect(screen.queryByText('Step 4')).toBeNull();
    expect(screen.getByText('servicePage.seeMoreLabel')).toBeTruthy();
  });

  test('shows all steps after clicking see more', () => {
    const steps = [1, 2, 3, 4, 5].map((i) => makeStep(i, `Step ${i}`));

    render(
      <ApplicationProcessSection
        title="Title"
        description=""
        steps={steps}
      />,
    );

    fireEvent.click(screen.getByText('servicePage.seeMoreLabel'));

    expect(screen.getByText('Step 4')).toBeTruthy();
    expect(screen.getByText('Step 5')).toBeTruthy();
    expect(screen.getByText('servicePage.seeLessLabel')).toBeTruthy();
  });

  test('does not show see more button when 3 or fewer steps', () => {
    const steps = [1, 2, 3].map((i) => makeStep(i, `Step ${i}`));

    render(
      <ApplicationProcessSection
        title="Title"
        description=""
        steps={steps}
      />,
    );

    expect(screen.queryByText('servicePage.seeMoreLabel')).toBeNull();
  });
});
