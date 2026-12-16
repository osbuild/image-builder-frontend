import React from 'react';

import { screen, waitFor } from '@testing-library/react';

import { ComposesResponseItem, ComposeStatus } from '@/store/api/backend';
import { createUser, hoverWithWait, renderWithRedux } from '@/test/testUtils';

import LocalInstance from '../components/LocalInstance';

const mockFilesAvailable = vi.fn(() => false);
const mockMachinesAvailable = vi.fn(() => false);

vi.mock('@/Hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/Hooks')>();
  return {
    ...actual,
    useCockpitFilesAvailable: () => mockFilesAvailable(),
    useCockpitMachinesAvailable: () => mockMachinesAvailable(),
  };
});

const mockComposeStatus: ComposeStatus = {
  image_status: {
    status: 'success',
    upload_status: {
      options: {
        artifact_path: '/var/lib/osbuild/store/test-image.qcow2',
      },
      status: 'success',
      type: 'local',
    },
  },
  request: {
    image_requests: [
      {
        architecture: 'x86_64',
        image_type: 'guest-image',
        upload_request: { type: 'local', options: {} },
      },
    ],
  },
} as unknown as ComposeStatus;

vi.mock('@/store/api/backend', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/api/backend')>();
  return {
    ...actual,
    useGetComposeStatusQuery: () => ({
      data: mockComposeStatus,
      isSuccess: true,
    }),
  };
});

const guestImageCompose: ComposesResponseItem = {
  id: 'local-guest-image',
  created_at: '2024-01-01T00:00:00Z',
  request: {
    distribution: 'rhel-9',
    image_requests: [
      {
        architecture: 'x86_64',
        image_type: 'guest-image',
        upload_request: { type: 'local', options: {} },
      },
    ],
  },
} as unknown as ComposesResponseItem;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('LocalInstance', () => {
  test('shows enabled "Open in file browser" when Files is available and Machines is not', async () => {
    mockFilesAvailable.mockReturnValue(true);
    mockMachinesAvailable.mockReturnValue(false);

    renderWithRedux(
      <LocalInstance compose={guestImageCompose} />,
      {},
      {
        preloadedState: { env: { isOnPremise: true } },
      },
    );

    const button = await screen.findByRole('link', {
      name: 'Open in file browser',
    });
    expect(button).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('shows disabled "Open in file browser" with tooltip when Files is unavailable', async () => {
    const user = createUser();
    mockFilesAvailable.mockReturnValue(false);
    mockMachinesAvailable.mockReturnValue(false);

    renderWithRedux(
      <LocalInstance compose={guestImageCompose} />,
      {},
      {
        preloadedState: { env: { isOnPremise: true } },
      },
    );

    const button = await screen.findByRole('link', {
      name: 'Open in file browser',
    });
    expect(button).toHaveAttribute('aria-disabled', 'true');

    await hoverWithWait(user, button);
    await waitFor(() => {
      expect(
        screen.getByText(/Install the "Files" application/),
      ).toBeInTheDocument();
    });
  });

  test('shows "Create VM" when Machines is available for guest-image', async () => {
    mockFilesAvailable.mockReturnValue(true);
    mockMachinesAvailable.mockReturnValue(true);

    renderWithRedux(
      <LocalInstance compose={guestImageCompose} />,
      {},
      {
        preloadedState: { env: { isOnPremise: true } },
      },
    );

    const button = await screen.findByRole('link', {
      name: 'Create VM',
    });
    expect(button).toBeInTheDocument();
  });

  test('shows "Create VM" when Machines is available even if Files is unavailable', async () => {
    mockFilesAvailable.mockReturnValue(false);
    mockMachinesAvailable.mockReturnValue(true);

    renderWithRedux(
      <LocalInstance compose={guestImageCompose} />,
      {},
      {
        preloadedState: { env: { isOnPremise: true } },
      },
    );

    const button = await screen.findByRole('link', {
      name: 'Create VM',
    });
    expect(button).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Open in file browser' }),
    ).not.toBeInTheDocument();
  });
});
