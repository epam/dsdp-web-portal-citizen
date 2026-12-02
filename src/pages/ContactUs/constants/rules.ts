const DEFAULT_PERSONAL_ID_PATTERN = /^[A-Z0-9]{5,7}$/;

const toRegExp = (source: string | undefined, fallback: RegExp): RegExp => {
  if (!source) {
    return fallback;
  }
  try {
    return new RegExp(source);
  } catch {
    return fallback;
  }
};

// formats are configurable per region via ENVIRONMENT_VARIABLES.personalIdPattern
export const getPersonalIdPattern = (): RegExp => toRegExp(
  ENVIRONMENT_VARIABLES?.personalIdPattern,
  DEFAULT_PERSONAL_ID_PATTERN,
);
export const APPLICATION_DESCRIPTION_MIN_LENGTH = 15;
export const APPLICATION_DESCRIPTION_MAX_LENGTH = 1500;
export const FULL_NAME_MIN_LENGTH = 3;
export const FULL_NAME_MAX_LENGTH = 128;
export const EMAIL_MAX_LENGTH = 320;
