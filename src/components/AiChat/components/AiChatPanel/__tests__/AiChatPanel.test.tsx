import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useMediaQuery } from '@material-ui/core';
import { fireEvent, portalRender, screen } from '#shared/utils/testUtils';
import { AiChatMessage } from 'api/aiChat';
import aiChatReducer, {
  AiChatState,
  checkAiChatHealthRequest,
  clearAiChatRequest,
  loadAiChatHistoryRequest,
  retryAiChatMessage,
  sendAiChatMessage,
  stopAiChatGenerationRequest,
  toggleAiChatExpanded,
} from 'store/aiChat/slice';
import AiChatPanel from '../AiChatPanel';
import { AI_CHAT_CMS_TEXTS } from '../../../__tests__/cmsTexts';

vi.mock('../AiChatPanel.styles', () => ({ default: () => ({}) }));
// Full screen (mobile and short windows) or not
vi.mock('@material-ui/core', async (importOriginal) => ({
  ...await importOriginal<typeof import('@material-ui/core')>(),
  useMediaQuery: vi.fn(() => false),
}));
vi.mock('../../AiChatComposer/AiChatComposer.styles', () => ({ default: () => ({}), INPUT_MAX_HEIGHT_SPACING: 20 }));
vi.mock('../../AiChatMessage/AiChatMessage.styles', () => ({ default: () => ({}) }));
vi.mock('components/Markdown/Markdown.styles', () => ({ default: () => ({}) }));
vi.mock('assets/ai-chat-bot.svg?react', () => ({ default: () => null }));
vi.mock('components/Skeleton/Skeleton.styles', () => ({ default: () => ({}) }));

vi.mock('#web-components/components/IconButton', () => ({
  default: ({
    children, onClick, disabled, 'aria-label': ariaLabel, 'data-xpath': dataXpath,
  }: Record<string, never>) => (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={ariaLabel} data-xpath={dataXpath}>
      {children}
    </button>
  ),
}));

vi.mock('#web-components/components/InlineButton', () => ({
  default: ({ children, onLinkClick, 'data-xpath': dataXpath }: Record<string, never>) => (
    <button type="button" onClick={onLinkClick} data-xpath={dataXpath}>{children}</button>
  ),
}));

const message = (overrides: Partial<AiChatMessage>): AiChatMessage => ({
  id: 'm_1',
  conversationId: 'c_1',
  role: 'user',
  content: 'Hello',
  status: 'done',
  createdAt: '2026-11-18T10:00:00.000Z',
  ...overrides,
});

const setup = ({
  aiChat = {},
  authenticated = true,
  historyLoading = false,
}: { aiChat?: Partial<AiChatState>; authenticated?: boolean; historyLoading?: boolean } = {}) => {
  const store = configureStore({
    reducer: combineReducers({
      aiChat: aiChatReducer,
      currentUser: (state = { authenticated }) => state,
      asyncAction: (state = {
        asyncActionMap: historyLoading ? { 'aiChat/loadAiChatHistory': { isLoading: true, isLoaded: false } } : {},
      }) => state,
    }),
    preloadedState: {
      aiChat: {
        isOpen: true,
        isExpanded: false,
        conversationId: 'c_1',
        messages: [],
        status: 'online',
        generation: null,
        isHistoryLoaded: true,
        ...aiChat,
      } as AiChatState,
    },
  });
  const dispatchSpy = vi.spyOn(store, 'dispatch');
  const onClose = vi.fn();
  portalRender(<AiChatPanel id="ai-chat-panel" content={AI_CHAT_CMS_TEXTS} onClose={onClose} />, { store });
  const dispatched = () => dispatchSpy.mock.calls.map(([action]) => action as { type: string; payload?: unknown });
  return { store, onClose, dispatched };
};

describe('AiChatPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useMediaQuery).mockReturnValue(false);
  });

  describe('for guests', () => {
    it('shows the sign-in reply and makes no chat requests', async () => {
      const { dispatched } = setup({ authenticated: false, aiChat: { isHistoryLoaded: false } });

      expect(await screen.findByText(/Please/)).toHaveTextContent('Please sign up first.');
      expect(screen.getByTestId('aiChat.input')).toBeDisabled();
      expect(screen.getByTestId('aiChat.input')).toHaveAttribute('placeholder', 'Sign in first');
      expect(screen.getByTestId('aiChat.clearButton')).toBeDisabled();
      expect(screen.getByText('online')).toBeInTheDocument();
      expect(dispatched()).toEqual([]);
    });

    it('shows the links of the guest message, opening in a new tab', async () => {
      setup({ authenticated: false, aiChat: { isHistoryLoaded: false } });

      const link = await screen.findByRole('link', { name: 'sign up' });
      expect(link).toHaveAttribute('href', '/onboarding');
      expect(link).toHaveAttribute('target', '_blank');
    });
  });

  describe('for signed-in users', () => {
    it('checks the backend health when opened', async () => {
      const { dispatched } = setup({ aiChat: { status: 'unknown' } });

      expect(await screen.findByText('connecting')).toBeInTheDocument();
      expect(dispatched()).toContainEqual(checkAiChatHealthRequest());
    });

    it('loads the history once the backend is online', async () => {
      const { dispatched } = setup({ aiChat: { isHistoryLoaded: false, conversationId: null } });

      await screen.findByRole('status', { name: 'loadingHistory' });
      expect(dispatched()).toContainEqual(loadAiChatHistoryRequest(null));
    });

    it('shows the history skeleton instead of the greeting until the history is loaded', async () => {
      setup({ aiChat: { isHistoryLoaded: false, status: 'unknown' } });

      expect(await screen.findByRole('status', { name: 'loadingHistory' })).toBeInTheDocument();
      expect(screen.queryByText('Hi there')).not.toBeInTheDocument();
    });

    it('does not load history while the backend is offline', async () => {
      const { dispatched } = setup({ aiChat: { isHistoryLoaded: false, status: 'offline' } });

      expect(await screen.findByText('offline')).toBeInTheDocument();
      expect(screen.getByTestId('aiChat.input')).toBeDisabled();
      expect(screen.getByTestId('aiChat.input')).toHaveAttribute('placeholder', 'unavailablePlaceholder');
      expect(dispatched().map(({ type }) => type)).not.toContain(loadAiChatHistoryRequest.type);
    });

    it('shows the greeting for an empty chat', async () => {
      setup();

      expect(await screen.findByText('Hi there')).toBeInTheDocument();
      expect(screen.getByText('Ask me about services.')).toBeInTheDocument();
      expect(screen.getByTestId('aiChat.input')).toHaveAttribute('placeholder', 'Type a question');
      expect(screen.getByTestId('aiChat.clearButton')).toBeDisabled();
    });

    it('shows the skeleton while a history request is in flight', async () => {
      setup({ historyLoading: true });

      expect(await screen.findByRole('status', { name: 'loadingHistory' })).toBeInTheDocument();
    });

    it('lists messages and hides system messages', async () => {
      setup({
        aiChat: {
          messages: [
            message({ id: 's_1', role: 'system', content: 'System prompt' }),
            message({ id: 'm_1', content: 'Question' }),
            message({ id: 'a_1', role: 'assistant', content: 'Answer' }),
          ],
        },
      });

      expect(await screen.findByText('Question')).toBeInTheDocument();
      expect(screen.getByText('Answer')).toBeInTheDocument();
      expect(screen.queryByText('System prompt')).not.toBeInTheDocument();
    });

    it('sends a message and shows the typing indicator until the first token', async () => {
      const { dispatched } = setup();
      const input = await screen.findByTestId('aiChat.input');

      fireEvent.change(input, { target: { value: 'Hello' } });
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(dispatched()).toContainEqual(expect.objectContaining({
        type: sendAiChatMessage.type,
        payload: expect.objectContaining({ content: 'Hello' }),
      }));
      expect(screen.getByRole('status', { name: 'typing' })).toBeInTheDocument();
      expect(screen.getByTestId('aiChat.sendButton')).toHaveAttribute('aria-label', 'stop');
    });

    it('stops a generating answer', async () => {
      const { dispatched } = setup({
        aiChat: {
          messages: [message({ status: 'pending' })],
          generation: { userMessageId: 'm_1', assistantMessageId: null },
        },
      });

      fireEvent.click(await screen.findByTestId('aiChat.sendButton'));

      expect(dispatched()).toContainEqual(stopAiChatGenerationRequest());
    });

    it('retries a failed message', async () => {
      const { dispatched } = setup({
        aiChat: { messages: [message({ status: 'error', clientMessageId: 'client_1' })] },
      });

      fireEvent.click(await screen.findByTestId('aiChat.retryButton'));

      expect(dispatched()).toContainEqual(
        retryAiChatMessage({ content: 'Hello', clientMessageId: 'client_1', messageId: 'm_1' }),
      );
    });

    it('clears the chat', async () => {
      const { dispatched } = setup({ aiChat: { messages: [message({})] } });

      fireEvent.click(await screen.findByTestId('aiChat.clearButton'));

      expect(dispatched()).toContainEqual(clearAiChatRequest());
      expect(await screen.findByText('Hi there')).toBeInTheDocument();
    });
  });

  it('expands to full height and collapses back on larger screens', async () => {
    const { store, dispatched } = setup();
    const expandButton = await screen.findByTestId('aiChat.expandButton');

    expect(screen.queryByTestId('aiChat.closeButton')).not.toBeInTheDocument();
    expect(expandButton).toHaveAttribute('aria-label', 'expand');

    fireEvent.click(expandButton);

    expect(dispatched()).toContainEqual(toggleAiChatExpanded());
    expect(store.getState().aiChat.isExpanded).toBe(true);
    expect(expandButton).toHaveAttribute('aria-label', 'collapse');
  });

  it('closes with Minimize and with Escape when full screen', async () => {
    vi.mocked(useMediaQuery).mockReturnValue(true);
    const { onClose } = setup({ aiChat: { isExpanded: true } });

    expect(screen.queryByTestId('aiChat.expandButton')).not.toBeInTheDocument();

    fireEvent.click(await screen.findByTestId('aiChat.closeButton'));
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.keyDown(document, { key: 'Enter' });

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('is a labelled dialog with a polite live region', async () => {
    setup();

    const dialog = await screen.findByRole('dialog', { name: 'Helper' });
    expect(dialog).toHaveAttribute('id', 'ai-chat-panel');
    expect(dialog.querySelector('[aria-live="polite"]')).not.toBeNull();
  });
});
