import { screen, waitFor, within } from '@testing-library/react';

import { RHEL_9 } from '@/constants';
import { type FilesystemSlice, initialState } from '@/store/slices/wizard';
import {
  clearWithWait,
  clickWithWait,
  createUser,
  tabWithWait,
  typeWithWait,
} from '@/test/testUtils';

import { renderFileSystemStep } from './helpers';
import {
  createDefaultFetchHandler,
  fetchMock,
  mockOscapProfile,
} from './mocks';

const getBasicFilesystem = (filesystem: FilesystemSlice) => {
  if (filesystem.mode !== 'basic') {
    throw new Error('Expected basic filesystem mode');
  }
  return filesystem;
};

const getBasicPartitions = (filesystem: FilesystemSlice) =>
  getBasicFilesystem(filesystem).filesystem.partitions;

fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.mockResponse(createDefaultFetchHandler);
});

afterEach(() => {
  fetchMock.resetMocks();
});

describe('FileSystem Component', () => {
  describe('Rendering', () => {
    test('displays step title and description', async () => {
      renderFileSystemStep();

      expect(
        await screen.findByRole('heading', {
          name: /File system configuration/i,
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          /Configure the system and partitioning for your image/i,
        ),
      ).toBeInTheDocument();
    });

    test('displays automatic partitioning by default', async () => {
      renderFileSystemStep();

      expect(
        await screen.findByRole('button', { name: /Automatic partitioning/i }),
      ).toBeInTheDocument();
    });

    test('displays basic filesystem partitioning when mode is basic', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: { partitions: [] },
        },
      });

      expect(
        await screen.findByRole('button', {
          name: /Basic filesystem partitioning/i,
        }),
      ).toBeInTheDocument();
    });

    test('displays advanced disk partitioning when mode is advanced', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'advanced',
          disk: { unit: 'GiB', partitions: [] },
        },
      });

      expect(
        await screen.findByRole('button', {
          name: /Advanced disk partitioning/i,
        }),
      ).toBeInTheDocument();
    });

    test('offers basic filesystem partitioning in package mode', async () => {
      const user = createUser();
      renderFileSystemStep();

      await clickWithWait(
        user,
        await screen.findByRole('button', { name: /Automatic partitioning/i }),
      );

      expect(
        screen.getByRole('option', { name: /Basic filesystem partitioning/i }),
      ).toBeInTheDocument();
    });

    test('does not offer basic filesystem partitioning in image mode', async () => {
      const user = createUser();
      renderFileSystemStep({
        details: {
          ...initialState.details,
          blueprint: { ...initialState.details.blueprint, mode: 'image' },
        },
      });

      await clickWithWait(
        user,
        await screen.findByRole('button', { name: /Automatic partitioning/i }),
      );

      expect(
        screen.queryByRole('option', {
          name: /Basic filesystem partitioning/i,
        }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('option', { name: /Advanced disk partitioning/i }),
      ).toBeInTheDocument();
    });
  });

  describe('Validation', () => {
    test('shows error for duplicate mount points', async () => {
      const user = createUser();
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '5',
                unit: 'GiB',
              },
              {
                id: '3',
                mountpoint: '/var',
                min_size: '3',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      await screen.findByRole('heading', {
        name: /File system configuration/i,
      });

      const partitionsTable = screen.getByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(partitionsTable).getAllByRole('row');
      const thirdRow = rows[3];

      const thirdRowMountpoint = within(thirdRow).getByDisplayValue('/var');
      await clickWithWait(user, thirdRowMountpoint);
      await clearWithWait(user, thirdRowMountpoint);
      await typeWithWait(user, thirdRowMountpoint, '/home');

      const mountPointAlerts = await screen.findAllByText(
        /duplicate mount points/i,
      );
      expect(mountPointAlerts.length).toBeGreaterThanOrEqual(1);
    });

    test('shows duplicate mountpoint error on an empty edited partition', async () => {
      const user = createUser();
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: 'empty',
                mountpoint: '',
                min_size: '3',
                unit: 'GiB',
              },
              {
                id: 'home',
                mountpoint: '/home',
                min_size: '5',
                unit: 'GiB',
              },
              {
                id: 'root',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const firstRow = within(table).getAllByRole('row')[1];
      const mountpointInput = within(firstRow).getByRole('textbox', {
        name: /mount point input/i,
      });

      await clickWithWait(user, mountpointInput);
      await typeWithWait(user, mountpointInput, '/home');
      await tabWithWait(user);

      expect(
        await within(firstRow).findByText(/duplicate mount points/i),
      ).toBeInTheDocument();
    });

    test('clears duplicate mount point error when resolved', async () => {
      const user = createUser();
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '5',
                unit: 'GiB',
              },
              {
                id: '3',
                mountpoint: '/home',
                min_size: '3',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const mountPointAlerts = await screen.findAllByText(
        /duplicate mount points/i,
      );
      expect(mountPointAlerts.length).toBeGreaterThanOrEqual(1);

      const partitionsTable = screen.getByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(partitionsTable).getAllByRole('row');
      const thirdRow = rows[3];

      const thirdRowMountpoint = within(thirdRow).getByDisplayValue('/home');
      await clickWithWait(user, thirdRowMountpoint);
      await clearWithWait(user, thirdRowMountpoint);
      await typeWithWait(user, thirdRowMountpoint, '/var');
      await tabWithWait(user);

      await waitFor(() =>
        expect(screen.queryAllByText(/duplicate mount points/i)).toHaveLength(
          0,
        ),
      );
    });

    test('shows validation error for invalid partition size', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '-5',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      expect(
        await screen.findByText(/should be a positive integer/i),
      ).toBeInTheDocument();
    });

    test('shows a duplicate name error for a new logical volume', async () => {
      const user = createUser();
      renderFileSystemStep({
        filesystem: {
          mode: 'advanced',
          disk: {
            unit: 'GiB',
            partitions: [
              {
                id: 'vg0',
                name: 'vg0',
                type: 'lvm',
                min_size: '11',
                unit: 'GiB',
                logical_volumes: [
                  {
                    id: 'existing-lv',
                    name: 'root',
                    type: 'lv',
                    mountpoint: '/',
                    min_size: '10',
                    unit: 'GiB',
                    fs_type: 'xfs',
                  },
                  {
                    id: 'new-lv',
                    name: undefined,
                    type: 'lv',
                    mountpoint: '/home',
                    min_size: '1',
                    unit: 'GiB',
                    fs_type: 'xfs',
                  },
                ],
              },
            ],
          },
        },
      });

      const nameInputs = await screen.findAllByRole('textbox', {
        name: /partition name input/i,
      });
      await typeWithWait(user, nameInputs[1], 'root');
      await tabWithWait(user);

      await waitFor(() =>
        expect(nameInputs[1]).toHaveAccessibleDescription(
          /Duplicate partition name: root/,
        ),
      );
      expect(nameInputs[1]).toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('State management', () => {
    test('updates partition size in store', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const minSizeInput = await screen.findByRole('textbox', {
        name: /minimum partition size/i,
      });

      await clickWithWait(user, minSizeInput);
      await clearWithWait(user, minSizeInput);
      await typeWithWait(user, minSizeInput, '15');
      await tabWithWait(user);

      expect(
        getBasicPartitions(store.getState().wizard.filesystem)[0].min_size,
      ).toBe('15');
    });

    test('clears disk minimum size in store', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'advanced',
          disk: {
            minsize: '20',
            unit: 'GiB',
            partitions: [],
          },
        },
      });

      const minSizeInput = await screen.findByRole('textbox', {
        name: /minimum disk size input/i,
      });

      await clickWithWait(user, minSizeInput);
      await clearWithWait(user, minSizeInput);
      await tabWithWait(user);

      expect(store.getState().wizard.filesystem).toMatchObject({
        mode: 'advanced',
        disk: { minsize: '' },
      });
    });

    test('updates partition unit in store', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const unitButton = await screen.findByRole('button', { name: 'GiB' });
      await clickWithWait(user, unitButton);

      const mibOption = await screen.findByRole('option', { name: 'MiB' });
      await clickWithWait(user, mibOption);

      expect(
        getBasicPartitions(store.getState().wizard.filesystem)[0].unit,
      ).toBe('MiB');
    });

    test('updates mountpoint in store', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '5',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const mountpointInputs = await screen.findAllByRole('textbox', {
        name: /mount point input/i,
      });

      await clickWithWait(user, mountpointInputs[1]);
      await clearWithWait(user, mountpointInputs[1]);
      await typeWithWait(user, mountpointInputs[1], '/home/cakerecipes');
      await tabWithWait(user);

      expect(
        getBasicPartitions(store.getState().wizard.filesystem)[1].mountpoint,
      ).toBe('/home/cakerecipes');
    });
  });

  describe('Partition management', () => {
    test('adds new partition when add button is clicked', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const initialLength = getBasicPartitions(
        store.getState().wizard.filesystem,
      ).length;
      expect(initialLength).toBe(1);

      const addButton = await screen.findByRole('button', {
        name: /add partition/i,
      });
      await clickWithWait(user, addButton);

      const newLength = getBasicPartitions(
        store.getState().wizard.filesystem,
      ).length;
      expect(newLength).toBe(2);
    });

    test('removes partition when remove button is clicked', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '5',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const initialLength = getBasicPartitions(
        store.getState().wizard.filesystem,
      ).length;
      expect(initialLength).toBe(2);

      const removeButtons = await screen.findAllByRole('button', {
        name: /remove partition/i,
      });
      await clickWithWait(user, removeButtons[1]);

      const newLength = getBasicPartitions(
        store.getState().wizard.filesystem,
      ).length;
      expect(newLength).toBe(1);
      expect(
        getBasicPartitions(store.getState().wizard.filesystem)[0].mountpoint,
      ).toBe('/');
    });

    test('root partition cannot be removed when it is the only one', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const removeButton = await screen.findByRole('button', {
        name: /remove partition/i,
      });
      expect(removeButton).toBeDisabled();
    });

    test('new partition has default values', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const addButton = await screen.findByRole('button', {
        name: /add partition/i,
      });
      await clickWithWait(user, addButton);

      const partitions = getBasicPartitions(store.getState().wizard.filesystem);
      const newPartition = partitions[partitions.length - 1];

      expect(newPartition.mountpoint).toBe('/home');
      expect(newPartition.min_size).toBe('1');
      expect(newPartition.unit).toBe('GiB');
    });

    test('subsequent partitions get next available mountpoint', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '5',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const addButton = await screen.findByRole('button', {
        name: /add partition/i,
      });
      await clickWithWait(user, addButton);

      const partitions = getBasicPartitions(store.getState().wizard.filesystem);
      expect(partitions[2].mountpoint).toBe('/var');
    });
  });

  describe('Partitioning mode', () => {
    test('displays partitioning mode selector for basic partitioning', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      expect(
        await screen.findByRole('button', {
          name: /select partitioning mode/i,
        }),
      ).toBeInTheDocument();
    });

    test('does not display partitioning mode selector for advanced partitioning', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'advanced',
          disk: {
            minsize: '20',
            unit: 'GiB',
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
                type: 'plain',
                fs_type: 'xfs',
              },
            ],
            type: undefined,
          },
        },
      });

      await screen.findByRole('heading', {
        name: /File system configuration/i,
      });

      expect(
        screen.queryByRole('button', {
          name: /select partitioning mode/i,
        }),
      ).not.toBeInTheDocument();
    });

    test('updates store when partitioning mode is changed', async () => {
      const user = createUser();
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      expect(
        getBasicFilesystem(store.getState().wizard.filesystem).partitioningMode,
      ).toBeUndefined();

      const modeSelector = await screen.findByRole('button', {
        name: /select partitioning mode/i,
      });
      await clickWithWait(user, modeSelector);

      const autoLvmOption = await screen.findByRole('option', {
        name: /auto-lvm partitioning/i,
      });
      await clickWithWait(user, autoLvmOption);

      expect(
        getBasicFilesystem(store.getState().wizard.filesystem).partitioningMode,
      ).toBe('auto-lvm');
    });
  });

  describe('Empty state', () => {
    test('shows at least one partition (root) by default', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');
      // Header row + 1 partition row
      expect(rows).toHaveLength(2);
    });
  });

  describe('Conditional rendering', () => {
    test('shows file system table in basic mode', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      expect(
        await screen.findByRole('grid', { name: /file system table/i }),
      ).toBeInTheDocument();
    });

    test('does not show file system table in automatic mode', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'automatic',
        },
      });

      await screen.findByRole('heading', {
        name: /File system configuration/i,
      });

      expect(
        screen.queryByRole('grid', { name: /file system table/i }),
      ).not.toBeInTheDocument();
    });

    test('shows add partition button in basic mode', async () => {
      renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });

      expect(
        await screen.findByRole('button', { name: /add partition/i }),
      ).toBeInTheDocument();
    });
  });

  describe('OpenSCAP required partitions', () => {
    const renderWithOscapPartitions = () => {
      return renderFileSystemStep({
        output: {
          ...initialState.output,
          distribution: RHEL_9,
        },
        compliance: {
          type: 'openscap',
          profileID: mockOscapProfile,
          policyID: undefined,
          policyTitle: undefined,
          fips: { enabled: false },
        },
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '2',
                mountpoint: '/home',
                min_size: '1',
                unit: 'GiB',
              },
              {
                id: '3',
                mountpoint: '/var',
                min_size: '5',
                unit: 'GiB',
              },
              {
                id: '4',
                mountpoint: '/tmp',
                min_size: '2',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });
    };

    test('OSCAP-required partition has disabled mountpoint input', async () => {
      renderWithOscapPartitions();

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');
      const requiredRow = rows[2]; // /home
      await waitFor(() =>
        expect(
          within(requiredRow).getByRole('textbox', {
            name: /mount point input/i,
          }),
        ).toBeDisabled(),
      );
    });

    test('OSCAP-required partition has disabled remove button', async () => {
      renderWithOscapPartitions();

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');
      const requiredRow = rows[3]; // /var
      await waitFor(() =>
        expect(
          within(requiredRow).getByRole('button', {
            name: /remove partition/i,
          }),
        ).toBeDisabled(),
      );
    });

    test('OSCAP-required partition has disabled size unit dropdown', async () => {
      renderWithOscapPartitions();

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');
      const requiredRow = rows[2]; // /home
      await waitFor(() =>
        expect(
          within(requiredRow).getByRole('button', { name: 'GiB' }),
        ).toBeDisabled(),
      );
    });

    test('non-required partition controls remain enabled', async () => {
      renderWithOscapPartitions();

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');

      // Check that a required row is locked
      const requiredRow = rows[2]; // /home — OSCAP-required
      await waitFor(() =>
        expect(
          within(requiredRow).getByRole('textbox', {
            name: /mount point input/i,
          }),
        ).toBeDisabled(),
      );

      // Verify the non-required row remains enabled
      const userRow = rows[4]; // /tmp — not in OSCAP profile
      expect(
        within(userRow).getByRole('textbox', { name: /mount point input/i }),
      ).toBeEnabled();
      expect(
        within(userRow).getByRole('button', { name: /remove partition/i }),
      ).toBeEnabled();
      expect(
        within(userRow).getByRole('button', { name: 'GiB' }),
      ).toBeEnabled();
    });

    test('shows draft size errors and only commits a valid size', async () => {
      const user = createUser();
      const { store } = renderWithOscapPartitions();

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');
      const varRow = rows[3]; // /var

      await waitFor(() =>
        expect(
          within(varRow).getByRole('textbox', {
            name: /mount point input/i,
          }),
        ).toBeDisabled(),
      );

      const sizeInput = within(varRow).getByRole('textbox', {
        name: /minimum partition size/i,
      });

      const committedSize = () =>
        getBasicPartitions(store.getState().wizard.filesystem).find(
          (partition) => partition.mountpoint === '/var',
        )?.min_size;

      await clickWithWait(user, sizeInput);
      await clearWithWait(user, sizeInput);
      expect(sizeInput).toHaveAccessibleDescription(
        /Partition size is required.*Minsize should be positive and non-zero/,
      );

      await typeWithWait(user, sizeInput, '1');
      expect(sizeInput).toHaveAccessibleDescription(
        /Minimum size must be at least 5 GiB/,
      );
      await tabWithWait(user);
      expect(committedSize()).toBe('5');
      expect(store.getState().wizard.validation.pendingInputs).toHaveLength(1);

      await clearWithWait(user, sizeInput);
      await typeWithWait(user, sizeInput, '6{Enter}');
      expect(committedSize()).toBe('6');
      expect(sizeInput).not.toHaveAttribute('aria-invalid');
      expect(store.getState().wizard.validation.pendingInputs).toHaveLength(0);
    });

    test('no validation error when size meets OSCAP minimum', async () => {
      renderWithOscapPartitions();

      const table = await screen.findByRole('grid', {
        name: /file system table/i,
      });
      const rows = within(table).getAllByRole('row');
      const varRow = rows[3]; // /var

      await waitFor(() =>
        expect(
          within(varRow).getByRole('textbox', {
            name: /mount point input/i,
          }),
        ).toBeDisabled(),
      );

      expect(
        screen.queryByText(/Minimum size must be at least/i),
      ).not.toBeInTheDocument();
    });
  });

  describe('Form submission', () => {
    test('pressing Enter in mountpoint input does not trigger page reload', async () => {
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '642a10c4-4ffc-471b-803d-44405ae4abf4',
                mountpoint: '/',
                min_size: '10',
                unit: 'GiB',
              },
              {
                id: '46acd579-e5a6-474a-875c-017394d70382',
                mountpoint: '',
                min_size: '10',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });
      const user = createUser();

      const mountpointInputs = await screen.findAllByRole('textbox', {
        name: /mount point input/i,
      });
      await typeWithWait(user, mountpointInputs[1], '/var{Enter}');

      expect(mountpointInputs[1]).toBeInTheDocument();
      expect(
        getBasicPartitions(store.getState().wizard.filesystem)[1].mountpoint,
      ).toBe('/var');
    });

    test('pressing Enter in minimum size input does not trigger page reload', async () => {
      const { store } = renderFileSystemStep({
        filesystem: {
          mode: 'basic',
          filesystem: {
            partitions: [
              {
                id: '1',
                mountpoint: '/var',
                min_size: '',
                unit: 'GiB',
              },
            ],
          },
          partitioningMode: undefined,
        },
      });
      const user = createUser();

      const minSizeInput = await screen.findByRole('textbox', {
        name: /minimum partition size/i,
      });
      await typeWithWait(user, minSizeInput, '20{Enter}');

      expect(minSizeInput).toBeInTheDocument();
      expect(
        getBasicPartitions(store.getState().wizard.filesystem)[0].min_size,
      ).toBe('20');
    });
  });
});
