import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  act, fireEvent, portalRender, screen, waitFor,
} from '#shared/utils/testUtils';
import type { CmsAiChatContent } from 'api/cms';
import aiChatReducer, { AiChatState } from 'store/aiChat/slice';
import asyncActionReducer from 'store/asyncAction/slice';
import cmsContentReducer, {
  getAiChatContentError, getAiChatContentRequest, getAiChatContentSuccess,
} from 'store/cmsContent/slice';
import { isPreviewEnabled } from 'utils/previewMode';
import AiChatWidget from '../AiChatWidget';
import { AI_CHAT_CMS_TEXTS } from './cmsTexts';

vi.mock('../AiChatWidget.styles', () => ({ default: () => ({}) }));
vi.mock('assets/ai-chat-bot.svg?react', () => ({ default: () => null }));
vi.mock('utils/previewMode', async (importOriginal) => ({
  ...await importOriginal<typeof import('utils/previewMode')>(),
  isPreviewEnabled: vi.fn(() => false),
}));

vi.mock('../components/AiChatPanel', async () => {
  const { forwardRef } = await import('react');
  type PanelStubProps = {
    id: string; content: { title: string }; onClose: () => void; style?: React.CSSProperties;
  };
  const PanelStub = forwardRef<HTMLDivElement, PanelStubProps>(({
    id, content, onClose, style,
  }, ref) => (
    <div ref={ref} style={style} role="dialog" aria-label={content.title} id={id} data-xpath="aiChat.panel">
      <button type="button" onClick={onClose} data-xpath="aiChat.closeButton">minimize</button>
    </div>
  ));
  return { default: PanelStub };
});

// `cms` is how the CMS texts request ends: loaded by default
const setup = (aiChat: Partial<AiChatState> = {}, cms: 'failed' | 'pending' | CmsAiChatContent = AI_CHAT_CMS_TEXTS) => {
  const store = configureStore({
    reducer: combineReducers({ aiChat: aiChatReducer, cmsContent: cmsContentReducer, asyncAction: asyncActionReducer }),
    preloadedState: {
      aiChat: {
        isOpen: false,
        isExpanded: false,
        conversationId: null,
        messages: [],
        status: 'unknown',
        generation: null,
        isHistoryLoaded: false,
        ...aiChat,
      } as AiChatState,
    },
  });
  const dispatchSpy = vi.spyOn(store, 'dispatch');
  portalRender(<AiChatWidget />, { store });
  if (cms !== 'pending') {
    act(() => {
      store.dispatch(cms === 'failed' ? getAiChatContentError({}) : getAiChatContentSuccess(cms));
    });
  }
  const dispatched = () => dispatchSpy.mock.calls.map(([action]) => action as { type: string });
  return { store, dispatched };
};

describe('AiChatWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isPreviewEnabled).mockReturnValue(false);
  });

  it('shows the closed launcher with its label from the CMS', async () => {
    setup();

    const launcher = await screen.findByTestId('aiChat.launcher');
    expect(launcher).toHaveAttribute('aria-expanded', 'false');
    expect(launcher).toHaveAttribute('aria-label', 'openChat');
    expect(launcher).toHaveTextContent('Ask Helper');
    expect(screen.queryByTestId('aiChat.panel')).not.toBeInTheDocument();
  });

  it('requests its texts from the CMS and shows nothing until they arrive', () => {
    const { dispatched } = setup({}, 'pending');

    expect(dispatched()).toContainEqual(getAiChatContentRequest());
    expect(screen.queryByTestId('aiChat.launcher')).not.toBeInTheDocument();
  });

  it('shows no chat when its texts cannot be loaded', () => {
    setup({ isOpen: true }, 'failed');

    expect(screen.queryByTestId('aiChat.launcher')).not.toBeInTheDocument();
    expect(screen.queryByTestId('aiChat.panel')).not.toBeInTheDocument();
  });

  it('opens and closes the chat from the launcher', async () => {
    const { store } = setup();
    const launcher = await screen.findByTestId('aiChat.launcher');

    fireEvent.click(launcher);

    expect(await screen.findByRole('dialog', { name: 'Helper' })).toBeInTheDocument();
    expect(store.getState().aiChat.isOpen).toBe(true);
    expect(launcher).toHaveAttribute('aria-expanded', 'true');
    expect(launcher).toHaveAttribute('aria-controls', 'ai-chat-panel');
    expect(launcher).toHaveAttribute('aria-label', 'closeChat');
    expect(launcher).not.toHaveTextContent('Ask Helper');

    fireEvent.click(launcher);

    await waitFor(() => expect(screen.queryByTestId('aiChat.panel')).not.toBeInTheDocument());
    expect(store.getState().aiChat.isOpen).toBe(false);
  });

  it('returns focus to the launcher when the panel closes itself', async () => {
    setup({ isOpen: true });

    fireEvent.click(await screen.findByTestId('aiChat.closeButton'));

    await waitFor(() => expect(screen.getByTestId('aiChat.launcher')).toHaveFocus());
  });

  it('renders nothing in CMS preview mode', async () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    setup({ isOpen: true });

    await waitFor(() => expect(screen.queryByTestId('aiChat.launcher')).not.toBeInTheDocument());
    expect(screen.queryByTestId('aiChat.panel')).not.toBeInTheDocument();
  });
});
