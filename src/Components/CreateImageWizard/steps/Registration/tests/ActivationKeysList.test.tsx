import { act, screen, waitFor } from '@testing-library/react';

import { initialState, setForceShowErrors } from '@/store/slices/wizard';
import { clickWithWait, createUser } from '@/test/testUtils';

import { renderRegistrationStep } from './helpers';
import {
  createDefaultFetchHandler,
  createFetchHandler,
  fetchMock,
  mockEmptyActivationKeys,
} from './mocks';

fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.mockResponse(createDefaultFetchHandler);
});

afterEach(() => {
  fetchMock.resetMocks();
  window.localStorage.removeItem('imageBuilder.recentActivationKey');
});

describe('Activation Keys List', () => {
  describe('Auto-selection', () => {
    test('auto-selects first key and saves to localStorage', async () => {
      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      const selectToggle = await screen.findByPlaceholderText(
        /select activation key/i,
      );

      await waitFor(() => {
        expect(selectToggle).toHaveValue('activation-key-1');
      });

      expect(
        window.localStorage.getItem('imageBuilder.recentActivationKey'),
      ).toBe('activation-key-1');
    });

    test('falls back to first key when stored key no longer exists', async () => {
      window.localStorage.setItem(
        'imageBuilder.recentActivationKey',
        'deleted-key',
      );

      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      const selectToggle = await screen.findByPlaceholderText(
        /select activation key/i,
      );

      await waitFor(() => {
        expect(selectToggle).toHaveValue('activation-key-1');
      });

      expect(
        window.localStorage.getItem('imageBuilder.recentActivationKey'),
      ).toBe('activation-key-1');
    });

    test('restores recent key from localStorage', async () => {
      window.localStorage.setItem(
        'imageBuilder.recentActivationKey',
        'test-key-alpha',
      );

      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      const selectToggle = await screen.findByPlaceholderText(
        /select activation key/i,
      );

      await waitFor(() => {
        expect(selectToggle).toHaveValue('test-key-alpha');
      });
    });
  });

  describe('Rendering', () => {
    test('displays activation key select', async () => {
      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      expect(
        await screen.findByPlaceholderText(/select activation key/i),
      ).toBeInTheDocument();
    });
  });

  describe('Activation Key Selection', () => {
    test('displays list of activation keys when opened', async () => {
      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });
      const user = createUser();

      const selectToggle = await screen.findByPlaceholderText(
        /select activation key/i,
      );
      await clickWithWait(user, selectToggle);

      await waitFor(() => {
        expect(
          screen.getByRole('option', { name: /activation-key-1/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('option', { name: /activation-key-2/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('option', { name: /test-key-alpha/i }),
        ).toBeInTheDocument();
      });
    });

    test('selects an activation key', async () => {
      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });
      const user = createUser();

      const selectToggle = await screen.findByPlaceholderText(
        /select activation key/i,
      );
      await clickWithWait(user, selectToggle);

      const option = await screen.findByRole('option', {
        name: /activation-key-1/i,
      });
      await clickWithWait(user, option);

      await waitFor(() => {
        expect(selectToggle).toHaveValue('activation-key-1');
      });
    });

    test('shows view details button for activation keys', async () => {
      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      expect(
        await screen.findByRole('button', { name: /view details/i }),
      ).toBeInTheDocument();
    });

    test('toggles activation key details visibility', async () => {
      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });
      const user = createUser();

      const viewDetailsButton = await screen.findByRole('button', {
        name: /view details/i,
      });

      expect(screen.queryByText(/Name/i)).not.toBeInTheDocument();

      await clickWithWait(user, viewDetailsButton);

      await waitFor(() => {
        expect(screen.getByText(/Name/i)).toBeInTheDocument();
      });

      await clickWithWait(user, viewDetailsButton);

      await waitFor(() => {
        expect(screen.queryByText(/Name/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Empty State', () => {
    test('handles empty activation keys list', async () => {
      fetchMock.mockResponse(
        createFetchHandler({ activationKeys: mockEmptyActivationKeys }),
      );

      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      const selectToggle = await screen.findByPlaceholderText(
        /select activation key/i,
      );

      expect(selectToggle).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    test('shows a failed activation key lookup when wizard errors are forced', async () => {
      fetchMock.mockResponse((request) => {
        if (request.url.endsWith('/activation_keys/activation-key-1')) {
          return Promise.resolve({ status: 404, body: '{}' });
        }
        return Promise.resolve(createDefaultFetchHandler(request));
      });

      const { store } = renderRegistrationStep();

      act(() => {
        store.dispatch(setForceShowErrors());
      });

      expect(
        await screen.findByText('Invalid activation key'),
      ).toBeInTheDocument();
    });

    test('shows error alert when activation keys fail to load', async () => {
      fetchMock.mockReject(new Error('Failed to fetch activation keys'));

      renderRegistrationStep({
        registration: {
          ...initialState.registration,
        },
      });

      expect(
        await screen.findByText(/activation keys unavailable/i),
      ).toBeInTheDocument();
    });
  });
});
