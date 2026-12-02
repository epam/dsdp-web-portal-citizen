import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import type { CmsAction } from 'api/cms';

export default function useOpenCmsAction() {
  const navigate = useNavigate();

  return useCallback((action: Pick<CmsAction, 'link' | 'isExternal'>) => {
    if (action.isExternal) {
      window.open(action.link, '_blank', 'noreferrer');
    } else {
      void navigate(action.link);
    }
  }, [navigate]);
}
