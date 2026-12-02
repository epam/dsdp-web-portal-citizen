import React from 'react';
import {
  describe, it, expect, vi,
} from 'vitest';
import { fireEvent, render, screen } from '#shared/utils/testUtils';
import { AiChatMessage as AiChatMessageModel } from 'api/aiChat';
import AiChatMessage from '../AiChatMessage';

vi.mock('../AiChatMessage.styles', () => ({ default: () => ({}) }));
vi.mock('components/Markdown/Markdown.styles', () => ({ default: () => ({}) }));

vi.mock('#web-components/components/InlineButton', () => ({
  default: ({ children, onLinkClick, 'data-xpath': dataXpath }: Record<string, never>) => (
    <button type="button" onClick={onLinkClick} data-xpath={dataXpath}>{children}</button>
  ),
}));

const message = (overrides: Partial<AiChatMessageModel> = {}): AiChatMessageModel => ({
  id: 'm_1',
  conversationId: 'c_1',
  role: 'user',
  content: 'Hello',
  status: 'done',
  createdAt: '2026-11-18T10:42:00.000Z',
  ...overrides,
});

describe('AiChatMessage', () => {
  it('shows a user message as plain text with its time', () => {
    render(<AiChatMessage message={message({ content: '**not bold**' })} onRetry={vi.fn()} />);

    expect(screen.getByText('**not bold**')).toBeInTheDocument();
    expect(screen.getByText(/^\d{2}:\d{2}$/)).toBeInTheDocument();
  });

  it('renders an assistant answer as Markdown', () => {
    render(<AiChatMessage message={message({ role: 'assistant', content: 'See [help](/help)' })} onRetry={vi.fn()} />);

    expect(screen.getByRole('link', { name: 'help' })).toHaveAttribute('href', '/help');
  });

  it('labels a stopped answer', () => {
    const stopped = message({ role: 'assistant', content: 'Partial', status: 'cancelled' });
    render(<AiChatMessage message={stopped} onRetry={vi.fn()} />);

    expect(screen.getByText(/· stopped$/)).toBeInTheDocument();
  });

  it('renders nothing before the first token arrives', () => {
    const { container } = render(
      <AiChatMessage message={message({ role: 'assistant', content: '', status: 'streaming' })} onRetry={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('offers Retry for a failed message with its original clientMessageId', () => {
    const onRetry = vi.fn();
    render(<AiChatMessage message={message({ status: 'error', clientMessageId: 'client_1' })} onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('errorMessage');
    fireEvent.click(screen.getByTestId('aiChat.retryButton'));

    expect(onRetry).toHaveBeenCalledWith({ content: 'Hello', clientMessageId: 'client_1', messageId: 'm_1' });
  });

  it('falls back to the message id when there is no clientMessageId', () => {
    const onRetry = vi.fn();
    render(<AiChatMessage message={message({ status: 'error' })} onRetry={onRetry} />);

    fireEvent.click(screen.getByTestId('aiChat.retryButton'));

    expect(onRetry).toHaveBeenCalledWith({ content: 'Hello', clientMessageId: 'm_1', messageId: 'm_1' });
  });
});
