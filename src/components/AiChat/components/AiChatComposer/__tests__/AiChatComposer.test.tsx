import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { fireEvent, render, screen } from '#shared/utils/testUtils';
import AiChatComposer, { AiChatComposerProps } from '../AiChatComposer';

vi.mock('../AiChatComposer.styles', () => ({ default: () => ({}), INPUT_MAX_HEIGHT_SPACING: 20 }));

vi.mock('#web-components/components/IconButton', () => ({
  default: ({
    children, onClick, disabled, 'aria-label': ariaLabel, 'data-xpath': dataXpath,
  }: Record<string, never>) => (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={ariaLabel} data-xpath={dataXpath}>
      {children}
    </button>
  ),
}));

const renderComposer = (props: Partial<AiChatComposerProps> = {}) => {
  const onSend = vi.fn();
  const onStop = vi.fn();
  render(
    <AiChatComposer
      disabled={false}
      placeholder="placeholder"
      disabledPlaceholder="unavailablePlaceholder"
      isGenerating={false}
      onSend={onSend}
      onStop={onStop}
      {...props}
    />,
  );
  return {
    onSend,
    onStop,
    input: screen.getByTestId('aiChat.input') as HTMLTextAreaElement,
    button: screen.getByTestId('aiChat.sendButton') as HTMLButtonElement,
  };
};

describe('AiChatComposer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('focuses the input and keeps Send disabled until there is text', () => {
    const { input, button } = renderComposer();

    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('placeholder', 'placeholder');
    expect(input).toHaveAttribute('maxlength', '200');
    expect(button).toBeDisabled();

    fireEvent.change(input, { target: { value: '   ' } });
    expect(button).toBeDisabled();

    fireEvent.change(input, { target: { value: 'Hello' } });
    expect(button).toBeEnabled();
  });

  it('sends the trimmed text on Enter and clears the input', () => {
    const { input, onSend } = renderComposer();

    fireEvent.change(input, { target: { value: '  Hello  ' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSend).toHaveBeenCalledWith('Hello');
    expect(input.value).toBe('');
  });

  it('does not send on Shift+Enter or for blank text', () => {
    const { input, onSend } = renderComposer();

    fireEvent.change(input, { target: { value: 'Line one' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSend).not.toHaveBeenCalled();
  });

  it('sends with the button', () => {
    const { input, button, onSend } = renderComposer();

    fireEvent.change(input, { target: { value: 'Hello' } });
    fireEvent.click(button);

    expect(onSend).toHaveBeenCalledWith('Hello');
  });

  it('turns the button into Stop while an answer is generating', () => {
    const {
      input, button, onSend, onStop,
    } = renderComposer({ isGenerating: true });

    fireEvent.change(input, { target: { value: 'Next question' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();

    expect(button).toHaveAttribute('aria-label', 'stop');
    fireEvent.click(button);
    expect(onStop).toHaveBeenCalled();
  });

  it('disables the input with the given placeholder', () => {
    const { input, button } = renderComposer({ disabled: true, disabledPlaceholder: 'guestPlaceholder' });

    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('placeholder', 'guestPlaceholder');
    expect(button).toBeDisabled();
  });
});
