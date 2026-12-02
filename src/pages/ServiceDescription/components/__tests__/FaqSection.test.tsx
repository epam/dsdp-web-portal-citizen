import React from 'react';
import {
  vi, describe, test, expect,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import FaqSection from '../FaqSection/FaqSection';

vi.mock('@material-ui/core', async () => {
  const actual = await vi.importActual<any>('@material-ui/core');
  const ReactModule = await vi.importActual<any>('react');
  const r = ReactModule?.default ?? ReactModule;
  return {
    ...actual,
    Accordion: (props: any) => r.createElement('div', { 'data-testid': 'accordion' }, props.children),
    AccordionSummary: (props: any) => r.createElement('div', { 'data-testid': 'accordion-summary' }, props.children),
    AccordionDetails: (props: any) => r.createElement('div', { 'data-testid': 'accordion-details' }, props.children),
    Box: (props: any) => r.createElement('div', { className: props.className }, props.children),
    makeStyles: () => () => ({}),
  };
});

vi.mock('#web-components/components/Typography', () => ({
  default: ({ children }: any) => <span>{children}</span>,
}));

vi.mock('components/Markdown', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@phosphor-icons/react', () => ({
  PlusIcon: () => <svg />,
  MinusIcon: () => <svg />,
}));

const makeQuestion = (id: number, title: string, description: string) => ({ id, title, description });

describe('FaqSection', () => {
  test('renders title and questions with answers', () => {
    const faq = {
      title: 'Common questions',
      description: null,
      questions: [
        makeQuestion(1, 'What is X?', 'X is ...'),
        makeQuestion(2, 'How to Y?', 'To Y you ...'),
      ],
    } as any;

    render(<FaqSection faq={faq} />);

    expect(screen.getByText('Common questions')).toBeTruthy();
    expect(screen.getByText('What is X?')).toBeTruthy();
    expect(screen.getByText('How to Y?')).toBeTruthy();
    expect(screen.getByText('X is ...')).toBeTruthy();
    expect(screen.getByText('To Y you ...')).toBeTruthy();
  });

  test('renders section description when provided', () => {
    const faq = {
      title: 'FAQ',
      description: 'Section intro text',
      questions: [],
    } as any;

    render(<FaqSection faq={faq} />);

    expect(screen.getByText('Section intro text')).toBeTruthy();
  });

  test('does not render description element when null', () => {
    const faq = { title: 'FAQ', description: null, questions: [] } as any;
    render(<FaqSection faq={faq} />);
    expect(screen.queryByText('Section intro text')).toBeNull();
  });

  test('renders without errors when questions array is empty', () => {
    const faq = { title: 'No questions yet', description: null, questions: [] } as any;
    render(<FaqSection faq={faq} />);
    expect(screen.getByText('No questions yet')).toBeTruthy();
    expect(screen.queryAllByTestId('accordion')).toHaveLength(0);
  });
});
