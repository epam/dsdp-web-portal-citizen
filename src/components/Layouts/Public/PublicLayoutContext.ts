import { createContext } from 'react';
import { ClassNameMap } from '@material-ui/core/styles/withStyles';
import { ErrorInfo } from '#shared/types/common';
import styles from './PublicLayout.styles';

// What the current page asks of the shared public layout (header, footer, background).
export interface PublicPageLayout {
  error?: ErrorInfo | null;
  errorSubtitle?: string;
  errorDescription?: string;
  className?: string;
  onLoginClick?: () => void;
  showGradientBackground?: boolean;
  fullWidthContent?: boolean;
  classes?: Partial<ClassNameMap<keyof ReturnType<typeof styles>>>;
}

export const DEFAULT_PAGE_LAYOUT: PublicPageLayout = {};

interface PublicLayoutContextValue {
  setPageLayout: (layout: PublicPageLayout) => void;
}

// The no-op default lets pages render on their own, e.g. in tests.
const PublicLayoutContext = createContext<PublicLayoutContextValue>({
  setPageLayout: () => undefined,
});

export default PublicLayoutContext;
