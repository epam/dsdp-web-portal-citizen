import { I18nValue } from '#shared/types/common';
import i18n from 'localization';

export const resolveI18nField = (
  field: string | I18nValue | undefined,
): string | undefined => {
  if (!field) return undefined;
  if (typeof field === 'string') return i18n.t(field);
  return i18n.t(field.key, field.params);
};
