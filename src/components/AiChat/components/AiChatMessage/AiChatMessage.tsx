import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import { DateTime } from 'luxon';
import InlineButton from '#web-components/components/InlineButton';
import Typography from '#web-components/components/Typography';
import { AiChatMessage as AiChatMessageModel, AiChatRetryPayload } from 'api/aiChat';
import Markdown from 'components/Markdown';
import { X_PATH } from 'constants/xPath';

import styles from './AiChatMessage.styles';

export interface AiChatMessageProps {
  message: AiChatMessageModel;
  onRetry: (payload: AiChatRetryPayload) => void;
}

const useStyles = makeStyles(styles, { name: 'AiChatMessage' });

export default function AiChatMessage({ message, onRetry }: Readonly<AiChatMessageProps>) {
  const classes = useStyles();
  const { t } = useTranslation('components', { keyPrefix: 'aiChat' });
  const {
    id, clientMessageId, role, content, status, createdAt,
  } = message;
  const isUser = role === 'user';

  const handleRetry = useCallback(() => {
    onRetry({ content, clientMessageId: clientMessageId ?? id, messageId: id });
  }, [onRetry, content, clientMessageId, id]);

  // An answer that has not received its first token yet is shown as the typing indicator
  if (!content) {
    return null;
  }

  return (
    <>
      <div className={clsx(classes.root, { [classes.user]: isUser, [classes.assistant]: !isUser })}>
        <div className={clsx(classes.bubble, { [classes.userBubble]: isUser, [classes.assistantBubble]: !isUser })}>
          {isUser ? (
            <Typography variant="textSmall" color="reversedPrimary">{content}</Typography>
          ) : (
            // react-markdown does not render raw HTML from the answer, so it needs no extra sanitizing.
            // Links open in a new tab, so following one doesn't reload the page under the chat
            <Markdown textVariant="textSmall" textColor="primary" openLinksInNewTab>{content}</Markdown>
          )}
        </div>
        <Typography variant="textTiny" color="subtle">
          {DateTime.fromISO(createdAt).toFormat('HH:mm')}
          {status === 'cancelled' && ` · ${t('stopped')}`}
        </Typography>
      </div>
      {status === 'error' && (
        <div className={classes.errorBubble} role="alert">
          <Typography variant="textSmall" className={classes.errorText}>{t('errorMessage')}</Typography>
          <InlineButton
            component="button"
            type="button"
            size="small"
            onLinkClick={handleRetry}
            classes={{ link: classes.retryLink, title: classes.retryTitle }}
            data-xpath={X_PATH.aiChatRetryButton}
          >
            {t('retry')}
          </InlineButton>
        </div>
      )}
    </>
  );
}
