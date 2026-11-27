import { describe, expect, it } from 'vitest';

import { createMockState } from '@/store/slices/wizard/tests/mockWizardState';

import { mapRegistrationCustomizations, mapSatelliteFiles } from '../mappers';
import { emptyRegistrationState, emptySatelliteState } from '../state';
import type { RegistrationSlice } from '../types';

const createState = (registration: RegistrationSlice) =>
  createMockState({ registration });

describe('mapRegistrationCustomizations', () => {
  describe('subscription', () => {
    it('returns subscription for rhc enabled', () => {
      const state = createState({
        ...emptyRegistrationState,
        insights: true,
        rhc: true,
        activationKey: 'my-key',
        orgId: '123',
        serverUrl: 'https://server.example.com',
        baseUrl: 'https://base.example.com',
      });
      const result = mapRegistrationCustomizations(state);
      expect(result.subscription).toEqual(
        expect.objectContaining({
          'activation-key': 'my-key',
          organization: 123,
          insights: true,
          rhc: true,
        }),
      );
    });

    it('returns subscription for insights enabled', () => {
      const state = createState({
        ...emptyRegistrationState,
        rhc: false,
        activationKey: 'my-key',
        orgId: '456',
      });
      const result = mapRegistrationCustomizations(state);
      expect(result.subscription).toEqual(
        expect.objectContaining({
          insights: true,
          rhc: false,
        }),
      );
    });

    it('returns subscription for register-now', () => {
      const state = createState({
        ...emptyRegistrationState,
        insights: false,
        rhc: false,
        activationKey: 'my-key',
        orgId: '789',
      });
      const result = mapRegistrationCustomizations(state);
      expect(result.subscription).toEqual(
        expect.objectContaining({
          insights: false,
          rhc: false,
        }),
      );
    });

    it('omits subscription for register-later', () => {
      const state = createState({ type: 'register-later' });
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'subscription',
      );
    });

    it('omits subscription for register-satellite', () => {
      const state = createState(emptySatelliteState);
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'subscription',
      );
    });

    it('omits subscription when orgId is missing', () => {
      const state = createState({
        ...emptyRegistrationState,
        rhc: true,
        activationKey: 'my-key',
      });
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'subscription',
      );
    });

    it('omits subscription when orgId is not numeric', () => {
      const state = createState({
        ...emptyRegistrationState,
        insights: true,
        rhc: true,
        activationKey: 'my-key',
        orgId: 'not-a-number',
      });
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'subscription',
      );
    });

    it('throws when activation key is empty for register-now type', () => {
      const state = createState({
        ...emptyRegistrationState,
        orgId: '123',
      });
      expect(() => mapRegistrationCustomizations(state)).toThrow(
        'Activation key unexpectedly undefined',
      );
    });
  });

  describe('aap_registration', () => {
    it('returns aap_registration when enabled with callback url', () => {
      const state = createState({
        type: 'register-later',
        aap: {
          callbackUrl: 'https://aap.example.com/callback',
          hostConfigKey: 'config-key',
          tlsCertificateAuthority: undefined,
          skipTlsVerification: undefined,
        },
      });
      const result = mapRegistrationCustomizations(state);
      expect(result.aap_registration).toEqual({
        ansible_callback_url: 'https://aap.example.com/callback',
        host_config_key: 'config-key',
        tls_certificate_authority: undefined,
        skip_tls_verification: undefined,
      });
    });

    it('omits aap_registration when disabled', () => {
      const state = createState({
        type: 'register-later',
      });
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'aap_registration',
      );
    });

    it('omits aap_registration when enabled but no fields set', () => {
      const state = createState({
        type: 'register-later',
        aap: {
          callbackUrl: '',
          hostConfigKey: '',
        },
      });
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'aap_registration',
      );
    });
  });

  describe('cacerts', () => {
    it('returns cacerts for satellite registration with cert', () => {
      const state = createState({
        type: 'register-satellite',
        command: 'sat-cmd',
        caCerts: ['PEM-CERT-DATA'],
      });
      const result = mapRegistrationCustomizations(state);
      expect(result.cacerts).toEqual({
        pem_certs: ['PEM-CERT-DATA'],
      });
    });

    it('omits cacerts when not satellite registration', () => {
      const state = createState({
        type: 'register-later',
      });
      expect(mapRegistrationCustomizations(state)).not.toHaveProperty(
        'cacerts',
      );
    });
  });
});

describe('mapSatelliteFiles', () => {
  it('returns files for satellite registration with command', () => {
    const state = createState({
      type: 'register-satellite',
      command: 'satellite-register --org=123',
      caCerts: [],
    });
    const result = mapSatelliteFiles(state);
    expect(result).toHaveLength(2);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ data_encoding: 'base64' }),
      ]),
    );
  });

  it('returns empty array when no command set', () => {
    const state = createState({
      type: 'register-satellite',
      command: '',
      caCerts: [],
    });
    expect(mapSatelliteFiles(state)).toEqual([]);
  });
});
