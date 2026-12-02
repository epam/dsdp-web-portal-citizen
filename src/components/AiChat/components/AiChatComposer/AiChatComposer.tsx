import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { makeStyles, useTheme } from '@material-ui/core';
import { ArrowRightIcon, StopIcon } from '@phosphor-icons/react';
import clsx from 'clsx';
import IconButton from '#web-components/components/IconButton';
import Typography from '#web-components/components/Typography';
import { X_PATH } from 'constants/xPath';

import styles, { INPUT_MAX_HEIGHT_SPACING } from './AiChatComposer.styles';

const AI_CHAT_MESSAGE_MAX_LENGTH = 200;

export interface AiChatComposerProps {
  disabled: boolean;
  placeholder: string;
  disabledPlaceholder: string;
  isGenerating: boolean;
  onSend: (content: string) => void;
  onStop: () => void;
}

const useStyles = makeStyles(styles, { name: 'AiChatComposer' });

export default function AiChatComposer({
  disabled, placeholder, disabledPlaceholder, isGenerating, onSend, onStop,
}: Readonly<AiChatComposerProps>) {
  const classes = useStyles();
  const { spacing } = useTheme();
  const { t } = useTranslation('components', { keyPrefix: 'aiChat' });
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !disabled && !isGenerating && Boolean(value.trim());

  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  }, [disabled]);

  // Grow with the content up to the max height, then scroll
  useEffect(() => {
    const input = inputRef.current;
    if (input) {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, spacing(INPUT_MAX_HEIGHT_SPACING))}px`;
    }
  }, [value, spacing]);

  const send = useCallback(() => {
    if (!canSend) {
      return;
    }
    onSend(value.trim());
    setValue('');
  }, [canSend, onSend, value]);

  const handleChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }, [send]);

  return (
    <div className={classes.root}>
      <div className={classes.field}>
        <div className={classes.fieldInner}>
          <textarea
            ref={inputRef}
            className={classes.input}
            rows={1}
            value={value}
            maxLength={AI_CHAT_MESSAGE_MAX_LENGTH}
            disabled={disabled}
            placeholder={disabled ? disabledPlaceholder : placeholder}
            aria-label={t('messageLabel')}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            data-xpath={X_PATH.aiChatInput}
          />
          <IconButton
            className={clsx(classes.sendButton, {
              [classes.stopButton]: isGenerating,
              [classes.sendButtonDisabled]: !isGenerating && !canSend,
            })}
            aria-label={isGenerating ? t('stop') : t('send')}
            title={isGenerating ? t('stop') : t('send')}
            disabled={!isGenerating && !canSend}
            onClick={isGenerating ? onStop : send}
            data-xpath={X_PATH.aiChatSendButton}
          >
            {isGenerating ? <StopIcon size={16} weight="fill" /> : <ArrowRightIcon size={20} weight="bold" />}
          </IconButton>
        </div>
      </div>
      <Typography variant="textTiny" color="subtle" className={classes.hint}>{t('hint')}</Typography>
    </div>
  );
}
