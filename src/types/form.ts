import { FormFunctionsEvalContext } from '#shared/types/form';
import { CurrentUser } from './user';

export type { FormSubmission } from '#web-components/components/Form/types';

export type FormEvalContext = {
  formVariables: Record<string, unknown> | null;
  currentUser: CurrentUser | null;
} & FormFunctionsEvalContext;

export interface FileMetadata {
  id: string;
  url: string;
  name: string;
  size: number;
  type: string;
  checksum: string;
}
