import { describe, expect, it } from 'vitest';

import {
  clearInstaller,
  initialState,
  type WizardState,
} from '@/store/slices/wizard';
import {
  createListenerApi,
  createMockState,
} from '@/store/slices/wizard/tests/mockWizardState';

import { clearUnsupportedInstaller } from '../listeners';

const createState = (
  imageTypes: WizardState['output']['imageTypes'],
  installer: Partial<WizardState['installer']> = {},
) =>
  createMockState({
    output: {
      ...initialState.output,
      imageTypes,
    },
    installer: {
      ...initialState.installer,
      ...installer,
    },
  });

describe('clearUnsupportedInstaller', () => {
  it('clears installer state when switching to a non-installer image type', () => {
    const listenerApi = createListenerApi(
      createState(['aws'], {
        unattended: true,
        sudoNopasswd: ['alice'],
      }),
    );

    clearUnsupportedInstaller({} as never, listenerApi as never);

    expect(listenerApi.dispatch).toHaveBeenCalledWith(clearInstaller());
  });

  it('keeps installer state for image-installer', () => {
    const listenerApi = createListenerApi(
      createState(['image-installer'], { sudoNopasswd: ['alice'] }),
    );

    clearUnsupportedInstaller({} as never, listenerApi as never);

    expect(listenerApi.dispatch).not.toHaveBeenCalled();
  });

  it('keeps installer state when no image types are selected', () => {
    const listenerApi = createListenerApi(
      createState([], {
        unattended: true,
        sudoNopasswd: ['alice'],
      }),
    );

    clearUnsupportedInstaller({} as never, listenerApi as never);

    expect(listenerApi.dispatch).not.toHaveBeenCalled();
  });
});
