import { describe, it, expect } from 'vitest';
import { emailBlacklistValidator } from '../formControls';

describe('formControlsUtils', () => {
  describe('emailBlacklistValidator', () => {
    it('should not allow blacklisted emails', () => {
      global.ENVIRONMENT_VARIABLES = {
        apiUrl: '',
        emailBlacklist: ['mail.com'],
        digitalDocumentsMaxFileSize: '100MB',
        digitalDocumentsMaxTotalFileSize: '100MB',
        language: 'az',
        supportedLanguages: ['az', 'en'],
      };
      expect(emailBlacklistValidator('test@mail.com')).toBe(true);
    });

    it('should allow not blacklisted emails', () => {
      global.ENVIRONMENT_VARIABLES = {
        apiUrl: '',
        emailBlacklist: ['mail.com'],
        digitalDocumentsMaxFileSize: '100MB',
        digitalDocumentsMaxTotalFileSize: '100MB',
        language: 'en',
        supportedLanguages: ['az', 'en'],
      };
      expect(emailBlacklistValidator('test@mail.ru')).toBe(false);
    });
  });
});
