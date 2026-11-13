import { describe, expect, it } from 'vitest';

import { VALID_CERTIFICATE } from '@/Components/CreateImageWizard/steps/Registration/tests/mocks/fixtures';
import {
  validateAapCallbackUrl,
  validateAapHostConfigKey,
  validateTlsCA,
} from '@/store/slices/wizard';

const invalidCertificate = 'not a PEM certificate';

describe('AAP validation', () => {
  describe('callback URL', () => {
    it.each([
      'https://controller.example.com/callback/',
      'http://controller.example.com/callback/',
    ])('accepts %s', (url) => {
      expect(validateAapCallbackUrl(url).errors).toEqual([]);
    });

    it.each(['', 'htt', 'ftp://controller.example.com', 'https://localhost'])(
      'rejects %s',
      (url) => {
        expect(validateAapCallbackUrl(url).errors.length).toBeGreaterThan(0);
      },
    );
  });

  describe('host config key', () => {
    it('accepts a non-empty key', () => {
      expect(validateAapHostConfigKey('config-key').errors).toEqual([]);
    });

    it('rejects an empty key', () => {
      expect(validateAapHostConfigKey('').errors.length).toBeGreaterThan(0);
    });
  });

  describe('certificate', () => {
    it('accepts and normalizes a PEM certificate as a single string', () => {
      const result = validateTlsCA(VALID_CERTIFICATE);

      expect(result.errors).toEqual([]);
      expect(result.data).toContain('-----BEGIN CERTIFICATE-----');
      expect(result.data).toContain('-----END CERTIFICATE-----');
    });

    it('rejects a malformed PEM certificate', () => {
      expect(validateTlsCA(invalidCertificate).errors.length).toBeGreaterThan(
        0,
      );
    });
  });
});
