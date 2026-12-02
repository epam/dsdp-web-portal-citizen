import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { isPreviewEnabled } from 'utils/previewMode';

// The click/keydown/submit guard in utils/previewNavigationGuard.ts only ever catches
// what it's told to via its selector — every new card, list item, or button is a
// silent gap until someone remembers to opt it in. react-router's own useBlocker
// intercepts every in-app transition through the router (useNavigate(), <Link>, and
// browser back/forward) regardless of which component triggered it, so this covers
// navigation centrally instead of per-component — the same pattern #shared/utils/
// RouterPrompt already uses for its unsaved-changes confirmation, just always-block
// instead of confirm-then-block.
//
// It does NOT cover full page loads (window.location.href) or window.open() — those
// never go through the router at all.
export default function usePreviewNavigationBlocker() {
  const blocker = useBlocker(() => isPreviewEnabled());

  useEffect(() => {
    if (blocker.state === 'blocked') {
      blocker.reset?.();
    }
  }, [blocker]);
}
