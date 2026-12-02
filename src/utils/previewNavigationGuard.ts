import { isPreviewEnabled } from './previewMode';

const BLOCKED_SELECTOR = 'a[href], [data-disable-in-preview]';

const handleCapturedClick = (event: MouseEvent) => {
  if (!isPreviewEnabled()) {
    return;
  }

  const { target } = event;
  if (!(target instanceof Element) || !target.closest(BLOCKED_SELECTOR)) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
};

// Card components implement their own keyboard activation (`onKeyDown` calling
// `onClick()` on Enter/Space) rather than relying on a native <button>, so no click
// is ever dispatched and the click guard above cannot see them. Blocking the keydown
// itself covers both those cards and native buttons.
const ACTIVATION_KEYS = ['Enter', ' ', 'Spacebar'];

const handleCapturedKeyDown = (event: KeyboardEvent) => {
  if (!isPreviewEnabled() || !ACTIVATION_KEYS.includes(event.key)) {
    return;
  }

  const { target } = event;
  if (!(target instanceof Element) || !target.closest(BLOCKED_SELECTOR)) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
};

// Pressing Enter inside a text field triggers implicit form submission, which
// does not reliably dispatch a click on the submit button — so the click guard
// alone can still leave a form (e.g. contact-us) submittable by keyboard.
// No form submission is ever meaningful while previewing, so block them all.
const handleCapturedSubmit = (event: Event) => {
  if (!isPreviewEnabled()) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
};

// Runs in the capture phase, ahead of React's own (bubble-phase) click handlers,
// so navigation/action links stay visually normal but never actually fire while
// a Strapi editor is previewing a single page.
export const installPreviewNavigationGuard = () => {
  document.addEventListener('click', handleCapturedClick, true);
  document.addEventListener('keydown', handleCapturedKeyDown, true);
  document.addEventListener('submit', handleCapturedSubmit, true);
};
