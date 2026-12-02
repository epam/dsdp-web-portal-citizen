import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';
import { isPreviewEnabled } from '../previewMode';
import { installPreviewNavigationGuard } from '../previewNavigationGuard';

vi.mock('../previewMode', () => ({
  isPreviewEnabled: vi.fn(() => false),
}));

describe('previewNavigationGuard', () => {
  beforeEach(() => {
    vi.mocked(isPreviewEnabled).mockReturnValue(false);
    document.body.innerHTML = '';
    installPreviewNavigationGuard();
  });

  const click = (element: Element) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    element.dispatchEvent(event);
    return event;
  };

  const keyDown = (element: Element, key: string) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    element.dispatchEvent(event);
    return event;
  };

  const submit = (form: HTMLFormElement) => {
    const event = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(event);
    return event;
  };

  it('does not block a navigation link when preview mode is disabled', () => {
    document.body.innerHTML = '<a href="/somewhere">Go</a>';
    const link = document.querySelector('a') as HTMLAnchorElement;

    const event = click(link);

    expect(event.defaultPrevented).toBe(false);
  });

  it('blocks clicks on a navigation link when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<a href="/somewhere">Go</a>';
    const link = document.querySelector('a') as HTMLAnchorElement;

    const event = click(link);

    expect(event.defaultPrevented).toBe(true);
  });

  it('blocks clicks on a descendant of a navigation link when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<a href="/somewhere"><span>Go</span></a>';
    const icon = document.querySelector('span') as HTMLSpanElement;

    const event = click(icon);

    expect(event.defaultPrevented).toBe(true);
  });

  it('blocks clicks on an element marked data-disable-in-preview when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<button data-disable-in-preview>Apply</button>';
    const button = document.querySelector('button') as HTMLButtonElement;

    const event = click(button);

    expect(event.defaultPrevented).toBe(true);
  });

  it('blocks clicks on a descendant of an element marked data-disable-in-preview', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<button data-disable-in-preview><span>Apply</span></button>';
    const label = document.querySelector('span') as HTMLSpanElement;

    const event = click(label);

    expect(event.defaultPrevented).toBe(true);
  });

  it('does not block clicks on unrelated elements when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<button>Just a button</button>';
    const button = document.querySelector('button') as HTMLButtonElement;

    const event = click(button);

    expect(event.defaultPrevented).toBe(false);
  });

  it('does not block form submission when preview mode is disabled', () => {
    document.body.innerHTML = '<form><input /><button type="submit">Send</button></form>';
    const form = document.querySelector('form') as HTMLFormElement;

    const event = submit(form);

    expect(event.defaultPrevented).toBe(false);
  });

  it('blocks form submission when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<form><input /><button type="submit">Send</button></form>';
    const form = document.querySelector('form') as HTMLFormElement;

    const event = submit(form);

    expect(event.defaultPrevented).toBe(true);
  });
  it('does not block Enter on an opted-in element when preview mode is disabled', () => {
    document.body.innerHTML = '<div role="button" data-disable-in-preview>Card</div>';
    const card = document.querySelector('[data-disable-in-preview]') as HTMLElement;

    const event = keyDown(card, 'Enter');

    expect(event.defaultPrevented).toBe(false);
  });

  it('blocks Enter and Space on an opted-in element when preview mode is enabled', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<div role="button" data-disable-in-preview>Card</div>';
    const card = document.querySelector('[data-disable-in-preview]') as HTMLElement;

    expect(keyDown(card, 'Enter').defaultPrevented).toBe(true);
    expect(keyDown(card, ' ').defaultPrevented).toBe(true);
  });

  it('blocks Enter fired from a child of an opted-in card', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<div data-disable-in-preview><span>Title</span></div>';
    const title = document.querySelector('span') as HTMLSpanElement;

    const event = keyDown(title, 'Enter');

    expect(event.defaultPrevented).toBe(true);
  });

  it('does not block typing keys, or keys on unrelated elements, in preview mode', () => {
    vi.mocked(isPreviewEnabled).mockReturnValue(true);
    document.body.innerHTML = '<div data-disable-in-preview>Card</div><input />';
    const card = document.querySelector('[data-disable-in-preview]') as HTMLElement;
    const input = document.querySelector('input') as HTMLInputElement;

    expect(keyDown(card, 'Tab').defaultPrevented).toBe(false);
    expect(keyDown(input, ' ').defaultPrevented).toBe(false);
    expect(keyDown(input, 'Enter').defaultPrevented).toBe(false);
  });
});
