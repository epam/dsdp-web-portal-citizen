import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  ButtonBase, Grow, makeStyles, useMediaQuery,
} from '@material-ui/core';
import { XIcon } from '@phosphor-icons/react';
import clsx from 'clsx';
import Typography from '#web-components/components/Typography';
import AiChatBotIcon from 'assets/ai-chat-bot.svg?react';
import { X_PATH } from 'constants/xPath';
import { closeAiChat, openAiChat, selectAiChatIsOpen } from 'store/aiChat';
import { getAiChatContentRequest, selectAiChatContent } from 'store/cmsContent';
import { isPreviewEnabled } from 'utils/previewMode';

import type AiChatPanelComponent from './components/AiChatPanel';
import styles from './AiChatWidget.styles';

const PANEL_ID = 'ai-chat-panel';
const PANEL_TRANSITION_MS = 200;

const useStyles = makeStyles(styles, { name: 'AiChatWidget' });

// "Ask AI" launcher fixed to the bottom-right corner of every portal page, plus the chat panel above it
export default function AiChatWidget() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation('components', { keyPrefix: 'aiChat' });
  const content = useSelector(selectAiChatContent);
  const isOpen = useSelector(selectAiChatIsOpen);
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const launcherRef = useRef<HTMLButtonElement>(null);
  const [AiChatPanel, setAiChatPanel] = useState<typeof AiChatPanelComponent | null>(null);

  // The texts are localized in the CMS, so they are reloaded with the language
  useEffect(() => {
    if (!isPreviewEnabled()) {
      dispatch(getAiChatContentRequest());
    }
  }, [dispatch, i18n.language]);

  // The chat body is loaded on the first open so it doesn't weigh on every page. Not React.lazy:
  // the open transition needs the panel element on its first frame, which Suspense can't guarantee
  useEffect(() => {
    if (isOpen && !AiChatPanel) {
      import('./components/AiChatPanel')
        .then(({ default: panel }) => setAiChatPanel(() => panel))
        .catch(() => dispatch(closeAiChat()));
    }
  }, [isOpen, AiChatPanel, dispatch]);

  // Return focus to the launcher however the chat was closed (launcher, Esc or "Minimize"), once the
  // panel has gone: the launcher is hidden while the full-screen chat is open on mobile
  const handlePanelExited = useCallback(() => {
    launcherRef.current?.focus();
  }, []);

  const handleClose = useCallback(() => {
    dispatch(closeAiChat());
  }, [dispatch]);

  const handleToggle = useCallback(() => {
    dispatch(isOpen ? closeAiChat() : openAiChat());
  }, [dispatch, isOpen]);

  // The chat texts live only in the CMS: without them (still loading or failed) there is no chat
  if (isPreviewEnabled() || !content) {
    return null;
  }

  return (
    <>
      {AiChatPanel && (
        // Grows out of the launcher corner and shrinks back into it; the panel stays mounted until it has shrunk
        <Grow
          in={isOpen}
          unmountOnExit
          timeout={prefersReducedMotion ? 0 : PANEL_TRANSITION_MS}
          style={{ transformOrigin: 'bottom right' }}
          onExited={handlePanelExited}
        >
          <AiChatPanel id={PANEL_ID} content={content} onClose={handleClose} />
        </Grow>
      )}
      <ButtonBase
        ref={launcherRef}
        className={clsx(classes.launcher, { [classes.launcherOpen]: isOpen })}
        aria-expanded={isOpen}
        aria-controls={isOpen ? PANEL_ID : undefined}
        aria-label={isOpen ? t('closeChat') : t('openChat', { label: content.launcherLabel })}
        onClick={handleToggle}
        data-xpath={X_PATH.aiChatLauncher}
      >
        <span className={classes.launcherIcon} aria-hidden="true">
          {isOpen ? <XIcon size={28} weight="bold" /> : <AiChatBotIcon width={36} height={36} />}
        </span>
        {!isOpen && (
          <Typography component="span" variant="accentMedium" color="accent">
            {content.launcherLabel}
          </Typography>
        )}
      </ButtonBase>
    </>
  );
}
