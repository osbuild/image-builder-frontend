import { describe, expect, it } from 'vitest';

import {
  changeFscMode,
  type FilesystemMode,
  type FilesystemSlice,
} from '@/store/slices/wizard';
import {
  createListenerApi,
  createMockState,
} from '@/store/slices/wizard/tests/mockWizardState';

import { clearUnsupportedFilesystem } from '../listeners';
import { emptyImageModeState, emptyPackageModeState } from '../output/state';

const getFilesystemState = (mode: FilesystemMode): FilesystemSlice => {
  switch (mode) {
    case 'automatic':
      return { mode };
    case 'basic':
      return { mode, filesystem: { partitions: [] } };
    case 'advanced':
      return { mode, disk: { unit: 'GiB', partitions: [] } };
  }
};

const createState = (mode: 'image' | 'package', fscMode: FilesystemMode) =>
  createMockState({
    output: mode === 'image' ? emptyImageModeState : emptyPackageModeState,
    filesystem: getFilesystemState(fscMode),
  });

describe('clearUnsupportedFilesystem', () => {
  it('resets basic partitioning when switching to image mode', () => {
    const listenerApi = createListenerApi(createState('image', 'basic'));

    clearUnsupportedFilesystem({} as never, listenerApi as never);

    expect(listenerApi.dispatch).toHaveBeenCalledWith(
      changeFscMode('automatic'),
    );
  });

  it('leaves basic partitioning untouched in package mode', () => {
    const listenerApi = createListenerApi(createState('package', 'basic'));

    clearUnsupportedFilesystem({} as never, listenerApi as never);

    expect(listenerApi.dispatch).not.toHaveBeenCalled();
  });

  it('does not reset advanced partitioning in image mode', () => {
    const listenerApi = createListenerApi(createState('image', 'advanced'));

    clearUnsupportedFilesystem({} as never, listenerApi as never);

    expect(listenerApi.dispatch).not.toHaveBeenCalled();
  });
});
