import { fireEvent, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

import { initialState } from '@/store/slices/wizard';
import { createUser } from '@/test/testUtils';

import { renderImageOutputMode, toggleImageOutputMode } from './helpers';

const mockGetHostDistro = vi.fn();

vi.mock('@/store/api/backend', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/api/backend')>();
  return {
    ...actual,
    getHostDistro: () => mockGetHostDistro(),
  };
});

describe('ImageOutputMode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetHostDistro.mockResolvedValue('rhel-10');
  });

  describe('Rendering', () => {
    test('displays image type label', async () => {
      renderImageOutputMode();

      expect(await screen.findByText(/image type/i)).toBeInTheDocument();
    });

    test('displays package mode button', async () => {
      renderImageOutputMode();

      expect(
        await screen.findByRole('button', { name: /package mode/i }),
      ).toBeInTheDocument();
    });

    test('displays image mode button', async () => {
      renderImageOutputMode();

      expect(
        await screen.findByRole('button', { name: /image mode/i }),
      ).toBeInTheDocument();
    });

    test('package mode is selected by default', async () => {
      renderImageOutputMode();

      const packageModeButton = await screen.findByRole('button', {
        name: /package mode/i,
      });
      expect(packageModeButton).toHaveAttribute('aria-pressed', 'true');
    });

    test('displays package mode description when package mode selected', async () => {
      renderImageOutputMode();

      expect(
        await screen.findByText(
          /rhel in package mode is a system managed by individually installing/i,
        ),
      ).toBeInTheDocument();
    });

    test('shows required indicator', async () => {
      renderImageOutputMode();

      expect(await screen.findByText('Image type')).toBeInTheDocument();
      expect(screen.getByText('*')).toBeInTheDocument();
    });
  });

  describe('Mode Selection', () => {
    test('can select image mode', async () => {
      renderImageOutputMode();
      const user = createUser();

      await toggleImageOutputMode(user, 'image');

      const imageModeButton = await screen.findByRole('button', {
        name: /image mode/i,
      });
      expect(imageModeButton).toHaveAttribute('aria-pressed', 'true');
    });

    test('displays image mode description when image mode selected', async () => {
      renderImageOutputMode({
        output: { ...initialState.output, mode: 'image' },
      });

      expect(
        await screen.findByText(
          /rhel image mode treats the entire operating system as a single, immutable/i,
        ),
      ).toBeInTheDocument();
    });

    test('can switch back to package mode', async () => {
      renderImageOutputMode({
        output: { ...initialState.output, mode: 'image' },
      });
      const user = createUser();

      await toggleImageOutputMode(user, 'package');

      const packageModeButton = await screen.findByRole('button', {
        name: /package mode/i,
      });
      expect(packageModeButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Redux State', () => {
    test('updates store when switching to image mode', async () => {
      const { store } = renderImageOutputMode();
      const user = createUser();

      expect(store.getState().wizard.output.mode).toBe('package');

      await toggleImageOutputMode(user, 'image');

      expect(store.getState().wizard.output.mode).toBe('image');
    });

    test('does not change distribution when switching to image mode', async () => {
      const { store } = renderImageOutputMode();
      const user = createUser();
      const distributionBefore = store.getState().wizard.output.distribution;

      await toggleImageOutputMode(user, 'image');

      expect(store.getState().wizard.output.distribution).toBe(
        distributionBefore,
      );
    });

    test('updates store when switching to package mode', async () => {
      const { store } = renderImageOutputMode({
        output: { ...initialState.output, mode: 'image' },
      });
      const user = createUser();

      await toggleImageOutputMode(user, 'package');

      expect(store.getState().wizard.output.mode).toBe('package');
    });

    test('renders with pre-populated image mode from state', async () => {
      renderImageOutputMode({
        output: { ...initialState.output, mode: 'image' },
      });

      const imageModeButton = await screen.findByRole('button', {
        name: /image mode/i,
      });
      expect(imageModeButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Host distro gating', () => {
    // The toggle is re-parented into the tooltip wrapper once the host
    // distro fetch resolves, so queries must run inside the waits.
    test('enables image mode on a RHEL 10 host', async () => {
      renderImageOutputMode();

      const imageModeButton = await screen.findByRole('button', {
        name: /image mode/i,
      });
      await waitFor(() => {
        expect(imageModeButton).toBeEnabled();
      });
      expect(
        screen.queryByTestId('image-mode-toggle-wrapper'),
      ).not.toBeInTheDocument();
    });

    test('disables the toggle without a tooltip while the host distro is unknown', async () => {
      // The check never resolves, so the host distro stays unknown
      mockGetHostDistro.mockReturnValue(new Promise(() => {}));

      renderImageOutputMode();

      const imageModeButton = await screen.findByRole('button', {
        name: /image mode/i,
      });
      expect(imageModeButton).toBeDisabled();
      expect(
        screen.queryByTestId('image-mode-toggle-wrapper'),
      ).not.toBeInTheDocument();
    });

    test('disables image mode on a Fedora host', async () => {
      mockGetHostDistro.mockResolvedValue('fedora-43');

      renderImageOutputMode();

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /image mode/i }),
        ).toBeDisabled();
      });
    });

    test('disables image mode on a CentOS Stream host', async () => {
      mockGetHostDistro.mockResolvedValue('centos-10');

      renderImageOutputMode();

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /image mode/i }),
        ).toBeDisabled();
      });
    });

    test('shows a coming soon tooltip on non-RHEL hosts', async () => {
      mockGetHostDistro.mockResolvedValue('fedora-43');

      renderImageOutputMode();

      const wrapper = await screen.findByTestId('image-mode-toggle-wrapper');
      fireEvent.mouseEnter(wrapper);

      expect(
        await screen.findByText(
          /image mode is currently available only on rhel 10 hosts/i,
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          /support for centos stream and fedora is coming soon/i,
        ),
      ).toBeInTheDocument();
    });
  });
});
