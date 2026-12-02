import React, {
  useCallback, useEffect, useMemo, useRef,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { makeStyles, Theme, useMediaQuery } from '@material-ui/core';
import { CaretDownIcon, CaretUpIcon, TrashIcon } from '@phosphor-icons/react';
import clsx from 'clsx';
import IconButton from '#web-components/components/IconButton';
import Typography from '#web-components/components/Typography';
import AiChatBotIcon from 'assets/ai-chat-bot.svg?react';
import Skeleton from 'components/Skeleton';
import { AiChatMessage as AiChatMessageModel, AiChatRetryPayload } from 'api/aiChat';
import type { CmsAiChatContent } from 'api/cms';
import { X_PATH } from 'constants/xPath';
import { aiChatFullScreenMedia } from 'styles/shared';
import {
  checkAiChatHealthRequest,
  clearAiChatRequest,
  loadAiChatHistoryRequest,
  retryAiChatMessage,
  selectAiChatConversationId,
  selectAiChatIsAvailable,
  selectAiChatIsAwaitingFirstToken,
  selectAiChatIsExpanded,
  selectAiChatIsGenerating,
  selectAiChatIsHistoryLoaded,
  selectAiChatIsHistoryLoading,
  selectAiChatIsOffline,
  selectAiChatStatus,
  selectAiChatMessages,
  sendAiChatMessage,
  stopAiChatGenerationRequest,
  toggleAiChatExpanded,
} from 'store/aiChat';
import type { AiChatStatus } from 'store/aiChat';
import AiChatMessage from '../AiChatMessage';
import AiChatComposer from '../AiChatComposer';

import styles from './AiChatPanel.styles';

export interface AiChatPanelProps {
  id: string;
  // Texts editors manage in the CMS
  content: CmsAiChatContent;
  onClose: () => void;
  // Set by the open/close transition that wraps the panel
  style?: React.CSSProperties;
}

const useStyles = makeStyles(styles, { name: 'AiChatPanel' });

// Placeholder conversation shown while the history loads: alternating question and answer bubbles
const HISTORY_SKELETON = [
  { isUser: true, width: '55%' },
  { isUser: false, width: '80%' },
  { isUser: true, width: '40%' },
  { isUser: false, width: '70%' },
];

const STATUS_LABEL_KEY: Record<AiChatStatus, string> = {
  unknown: 'connecting',
  online: 'online',
  offline: 'offline',
};

const AiChatPanel = React.forwardRef<HTMLDivElement, Readonly<AiChatPanelProps>>(({
  id, content, onClose, style,
}, ref) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t } = useTranslation('components', { keyPrefix: 'aiChat' });
  const messages = useSelector(selectAiChatMessages);
  const conversationId = useSelector(selectAiChatConversationId);
  const isHistoryLoaded = useSelector(selectAiChatIsHistoryLoaded);
  const isHistoryLoading = useSelector(selectAiChatIsHistoryLoading);
  const isOffline = useSelector(selectAiChatIsOffline);
  const status = useSelector(selectAiChatStatus);
  const isGenerating = useSelector(selectAiChatIsGenerating);
  const isAwaitingFirstToken = useSelector(selectAiChatIsAwaitingFirstToken);
  const isAvailable = useSelector(selectAiChatIsAvailable);
  const isExpanded = useSelector(selectAiChatIsExpanded);
  // Mobile and short windows are always full screen, without the launcher, so the header button minimizes there.
  // noSsr reads the media query on the first render, so mobile never flashes the expand button or height
  const isFullScreen = useMediaQuery((theme: Theme) => aiChatFullScreenMedia(theme), { noSsr: true });
  const expandLabel = isExpanded ? t('collapse') : t('expand');
  const bodyRef = useRef<HTMLDivElement>(null);

  // Guests get a single canned answer instead of a conversation
  const guestMessage = useMemo((): AiChatMessageModel => ({
    id: 'guest',
    conversationId: '',
    role: 'assistant',
    content: content.guestMessage,
    status: 'done',
    createdAt: new Date().toISOString(),
  }), [content.guestMessage]);

  const visibleMessages = messages.filter(({ role }) => role !== 'system');
  const isEmpty = !visibleMessages.length && !isGenerating;
  // From opening until the history has loaded (health check included), so the greeting doesn't flash first
  const isHistoryPending = isAvailable && isEmpty && (isHistoryLoading || (!isHistoryLoaded && status !== 'offline'));

  useEffect(() => {
    if (isAvailable) {
      dispatch(checkAiChatHealthRequest());
    }
  }, [dispatch, isAvailable]);

  // History is requested once the backend is known to be reachable. Without a conversation stored
  // in this tab, the latest one is loaded from the server
  useEffect(() => {
    if (isAvailable && status === 'online' && !isHistoryLoaded) {
      dispatch(loadAiChatHistoryRequest(conversationId));
    }
  }, [dispatch, isAvailable, status, conversationId, isHistoryLoaded]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Keep the latest message, including a streaming answer, in view
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, isAwaitingFirstToken]);

  const handleSend = useCallback((text: string) => {
    dispatch(sendAiChatMessage(text));
  }, [dispatch]);

  const handleStop = useCallback(() => {
    dispatch(stopAiChatGenerationRequest());
  }, [dispatch]);

  const handleRetry = useCallback((payload: AiChatRetryPayload) => {
    dispatch(retryAiChatMessage(payload));
  }, [dispatch]);

  const handleClear = useCallback(() => {
    dispatch(clearAiChatRequest());
  }, [dispatch]);

  const handleToggleExpanded = useCallback(() => {
    dispatch(toggleAiChatExpanded());
  }, [dispatch]);

  const renderBody = () => {
    if (!isAvailable) {
      return <AiChatMessage message={guestMessage} onRetry={handleRetry} />;
    }
    if (isHistoryPending) {
      return (
        <div className={classes.historySkeleton} role="status" aria-label={t('loadingHistory')}>
          {HISTORY_SKELETON.map(({ isUser, width }) => (
            <Skeleton
              key={width}
              width={width}
              className={clsx(classes.skeletonBubble, {
                [classes.skeletonUser]: isUser,
                [classes.skeletonAssistant]: !isUser,
              })}
            />
          ))}
        </div>
      );
    }
    if (isEmpty) {
      return (
        <div className={classes.centered}>
          <Typography variant="h2" className={classes.emptyTitle}>{content.emptyTitle}</Typography>
          <Typography variant="textSmall" color="secondary" className={classes.emptyDescription}>
            {content.emptyDescription}
          </Typography>
        </div>
      );
    }
    return (
      <>
        {visibleMessages.map((message) => (
          <AiChatMessage key={message.id} message={message} onRetry={handleRetry} />
        ))}
        {isAwaitingFirstToken && (
          <div className={classes.typing} role="status" aria-label={t('typing')}>
            <i className={classes.typingDot} />
            <i className={classes.typingDot} />
            <i className={classes.typingDot} />
          </div>
        )}
      </>
    );
  };

  return (
    <div
      ref={ref}
      id={id}
      style={style}
      className={classes.panel}
      role="dialog"
      aria-label={content.title}
      data-xpath={X_PATH.aiChatPanel}
    >
      {/* The height lives here: the open/close transition overwrites the `transition` style of the outer element */}
      <div className={clsx(classes.inner, { [classes.innerExpanded]: isExpanded && !isFullScreen })}>
        <div className={classes.header}>
          <div className={classes.avatar} aria-hidden="true">
            <AiChatBotIcon width={26} height={26} />
          </div>
          <div className={classes.who}>
            <Typography variant="accentMedium" color="accent">{content.title}</Typography>
            <Typography
              component="span"
              variant="textTiny"
              className={clsx(classes.status, { [classes.statusMuted]: isAvailable && status !== 'online' })}
            >
              {isAvailable ? t(STATUS_LABEL_KEY[status]) : t('online')}
            </Typography>
          </div>
          <div className={classes.headerActions}>
            <IconButton
              className={clsx(classes.headerButton, classes.clearButton)}
              title={t('clearChat')}
              aria-label={t('clearChat')}
              disabled={!isAvailable || isEmpty}
              onClick={handleClear}
              data-xpath={X_PATH.aiChatClearButton}
            >
              <TrashIcon size={24} />
            </IconButton>
            {/* The launcher below closes the chat, so on larger screens this button resizes it instead */}
            {isFullScreen ? (
              <IconButton
                className={classes.headerButton}
                title={t('minimize')}
                aria-label={t('minimize')}
                onClick={onClose}
                data-xpath={X_PATH.aiChatCloseButton}
              >
                <CaretDownIcon size={24} />
              </IconButton>
            ) : (
              <IconButton
                className={classes.headerButton}
                title={expandLabel}
                aria-label={expandLabel}
                onClick={handleToggleExpanded}
                data-xpath={X_PATH.aiChatExpandButton}
              >
                {isExpanded ? <CaretDownIcon size={24} /> : <CaretUpIcon size={24} />}
              </IconButton>
            )}
          </div>
        </div>

        <div className={classes.body} ref={bodyRef} aria-live="polite">
          {/* Re-keyed when loading ends, so the history or greeting fades in instead of popping up */}
          <div key={isHistoryPending ? 'pending' : 'ready'} className={classes.content}>
            {renderBody()}
          </div>
        </div>

        <AiChatComposer
          disabled={!isAvailable || isOffline}
          placeholder={content.placeholder}
          disabledPlaceholder={isAvailable ? t('unavailablePlaceholder') : content.guestPlaceholder}
          isGenerating={isGenerating}
          onSend={handleSend}
          onStop={handleStop}
        />
      </div>
    </div>
  );
});

AiChatPanel.displayName = 'AiChatPanel';

export default AiChatPanel;
