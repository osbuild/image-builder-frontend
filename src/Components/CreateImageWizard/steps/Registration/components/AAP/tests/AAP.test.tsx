import { screen } from '@testing-library/react';

import { VALID_CERTIFICATE } from '@/Components/CreateImageWizard/steps/Registration/tests/mocks/fixtures';
import { initialState } from '@/store/slices/wizard';
import {
  clickWithWait,
  createUser,
  tabWithWait,
  typeWithWait,
} from '@/test/testUtils';

import {
  enterCallbackUrl,
  enterCertificate,
  enterHostConfigKey,
  renderAAPStep,
  toggleInsecureCheckbox,
} from './helpers';

describe('AAP Component', () => {
  describe('Rendering', () => {
    test('displays required input fields', async () => {
      renderAAPStep();

      expect(
        await screen.findByRole('textbox', { name: /ansible callback url/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('textbox', { name: /host config key/i }),
      ).toBeInTheDocument();
    });
  });

  describe('Required field validation', () => {
    test('shows required errors when the wizard forces error display', async () => {
      renderAAPStep({
        validation: {
          forceShowErrors: true,
          pendingInputs: [],
        },
      });

      expect(
        await screen.findByText('Callback URL is required'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Host config key is required'),
      ).toBeInTheDocument();
    });
  });

  describe('Callback URL', () => {
    test('can enter a callback URL', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'https://controller.example.com/callback/');

      const input = await screen.findByRole('textbox', {
        name: /ansible callback url/i,
      });
      expect(input).toHaveValue('https://controller.example.com/callback/');
    });

    test('shows insecure checkbox for HTTPS URLs', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'https://controller.example.com/callback/');

      expect(
        await screen.findByRole('checkbox', { name: /insecure/i }),
      ).toBeInTheDocument();
    });

    test('does not show insecure checkbox for HTTP URLs', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'http://controller.example.com/callback/');

      expect(
        screen.queryByRole('checkbox', { name: /insecure/i }),
      ).not.toBeInTheDocument();
    });
  });

  describe('Host Config Key', () => {
    test('can enter a host config key', async () => {
      renderAAPStep();
      const user = createUser();

      await enterHostConfigKey(user, 'my-host-config-key');

      const input = await screen.findByRole('textbox', {
        name: /host config key/i,
      });
      expect(input).toHaveValue('my-host-config-key');
    });
  });

  describe('TLS Configuration', () => {
    test('certificate input is visible by default for HTTPS URLs', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'https://controller.example.com/callback/');

      expect(
        await screen.findByText(/Certificate authority/i),
      ).toBeInTheDocument();
    });

    test('certificate input is hidden when insecure checkbox is checked', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'https://controller.example.com/callback/');
      await screen.findByRole('checkbox', { name: /insecure/i });

      await toggleInsecureCheckbox(user);

      expect(
        screen.queryByText(/Certificate authority/i),
      ).not.toBeInTheDocument();
    });

    test('typing a partial URL does not show certificate errors', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'htt');

      expect(
        screen.queryByText(/HTTP URL requires a custom TLS certificate/i),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/HTTPS URL requires either/i),
      ).not.toBeInTheDocument();
    });

    test('certificate input reappears when insecure checkbox is unchecked', async () => {
      renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'https://controller.example.com/callback/');
      await screen.findByRole('checkbox', { name: /insecure/i });

      await toggleInsecureCheckbox(user);
      await toggleInsecureCheckbox(user);

      expect(
        await screen.findByText(/Certificate authority/i),
      ).toBeInTheDocument();
    });

    test('commits a validated CA certificate as a string', async () => {
      const { store } = renderAAPStep();
      const user = createUser();

      await enterCertificate(user, VALID_CERTIFICATE);
      await tabWithWait(user);

      const tlsCertificateAuthority =
        store.getState().wizard.registration.aap?.tlsCertificateAuthority;
      expect(tlsCertificateAuthority).toContain('-----BEGIN CERTIFICATE-----');
      expect(tlsCertificateAuthority).toContain('-----END CERTIFICATE-----');
    });

    test('does not commit an invalid edit over a stored certificate', async () => {
      const { store } = renderAAPStep({
        registration: {
          ...initialState.registration,
          aap: {
            callbackUrl: 'https://controller.example.com/callback/',
            hostConfigKey: 'host-key',
            tlsCertificateAuthority: VALID_CERTIFICATE,
            skipTlsVerification: false,
          },
        },
      });
      const user = createUser();

      await enterCertificate(user, 'not a certificate');
      await tabWithWait(user);

      expect(
        await screen.findByText(/No valid certificate format found/i),
      ).toBeInTheDocument();
      expect(
        store.getState().wizard.registration.aap?.tlsCertificateAuthority,
      ).toBe(VALID_CERTIFICATE);
    });

    test('clearing the CA certificate removes it from registration state', async () => {
      const { store } = renderAAPStep({
        registration: {
          ...initialState.registration,
          aap: {
            callbackUrl: 'https://controller.example.com/callback/',
            hostConfigKey: 'host-key',
            tlsCertificateAuthority: VALID_CERTIFICATE,
            skipTlsVerification: false,
          },
        },
      });
      const user = createUser();

      await clickWithWait(user, screen.getByRole('button', { name: /clear/i }));

      expect(
        store.getState().wizard.registration.aap?.tlsCertificateAuthority,
      ).toBeUndefined();
    });
  });

  describe('Initial State', () => {
    test('renders with pre-populated callback URL from state', async () => {
      renderAAPStep({
        registration: {
          ...initialState.registration,
          aap: {
            callbackUrl: 'https://existing.controller.com/callback/',
            hostConfigKey: '',
            tlsCertificateAuthority: '',
            skipTlsVerification: false,
          },
        },
      });

      const input = await screen.findByRole('textbox', {
        name: /ansible callback url/i,
      });
      expect(input).toHaveValue('https://existing.controller.com/callback/');
    });

    test('renders with pre-populated host config key from state', async () => {
      renderAAPStep({
        registration: {
          ...initialState.registration,
          aap: {
            callbackUrl: '',
            hostConfigKey: 'existing-key',
            tlsCertificateAuthority: '',
            skipTlsVerification: false,
          },
        },
      });

      const input = await screen.findByRole('textbox', {
        name: /host config key/i,
      });
      expect(input).toHaveValue('existing-key');
    });

    test('renders with insecure checkbox checked when skipTlsVerification is true', async () => {
      renderAAPStep({
        registration: {
          ...initialState.registration,
          aap: {
            callbackUrl: 'https://controller.example.com/callback/',
            hostConfigKey: '',
            tlsCertificateAuthority: '',
            skipTlsVerification: true,
          },
        },
      });

      const checkbox = await screen.findByRole('checkbox', {
        name: /insecure/i,
      });
      expect(checkbox).toBeChecked();
    });
  });

  describe('State Updates', () => {
    test('updates store when callback URL is entered', async () => {
      const { store } = renderAAPStep();
      const user = createUser();

      await enterCallbackUrl(user, 'https://controller.example.com/callback/');

      expect(store.getState().wizard.registration.aap?.callbackUrl).toBe(
        'https://controller.example.com/callback/',
      );
    });

    test('updates store when host config key is entered', async () => {
      const { store } = renderAAPStep();
      const user = createUser();

      await enterHostConfigKey(user, 'my-host-config-key');

      expect(store.getState().wizard.registration.aap?.hostConfigKey).toBe(
        'my-host-config-key',
      );
    });

    test('updates store when insecure checkbox is toggled', async () => {
      const { store } = renderAAPStep({
        registration: {
          ...initialState.registration,
          aap: {
            callbackUrl: 'https://controller.example.com/callback/',
            hostConfigKey: '',
            tlsCertificateAuthority: '',
            skipTlsVerification: false,
          },
        },
      });
      const user = createUser();

      expect(
        store.getState().wizard.registration.aap?.skipTlsVerification,
      ).toBe(false);

      await toggleInsecureCheckbox(user);

      expect(
        store.getState().wizard.registration.aap?.skipTlsVerification,
      ).toBe(true);
    });
  });

  describe('Form submission', () => {
    test('pressing Enter in callback URL input does not trigger page reload', async () => {
      const { store } = renderAAPStep();
      const user = createUser();

      const callbackUrlInput = await screen.findByRole('textbox', {
        name: /ansible callback url/i,
      });
      await typeWithWait(
        user,
        callbackUrlInput,
        'https://controller.example.com/callback/{Enter}',
      );
      await tabWithWait(user);

      expect(
        screen.getByRole('textbox', { name: /host config key/i }),
      ).toBeInTheDocument();
      expect(callbackUrlInput).toBeInTheDocument();
      expect(store.getState().wizard.registration.aap?.callbackUrl).toBe(
        'https://controller.example.com/callback/',
      );
    });

    test('pressing Enter in host config key input does not trigger page reload', async () => {
      const { store } = renderAAPStep();
      const user = createUser();

      const hostConfigKeyInput = await screen.findByRole('textbox', {
        name: /host config key/i,
      });
      await typeWithWait(user, hostConfigKeyInput, 'test-config-key{Enter}');
      await tabWithWait(user);

      expect(
        screen.getByRole('textbox', { name: /ansible callback url/i }),
      ).toBeInTheDocument();
      expect(hostConfigKeyInput).toBeInTheDocument();
      expect(store.getState().wizard.registration.aap?.hostConfigKey).toBe(
        'test-config-key',
      );
    });
  });
});
