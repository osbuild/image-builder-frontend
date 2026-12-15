import { describe, expect, it } from 'vitest';

import {
  changeAapEnabled,
  changeRegistrationType,
  emptyRegistrationState,
  emptySatelliteState,
  initialState,
  type WizardState,
} from '@/store/slices/wizard';
import {
  createListenerApi,
  createMockState,
} from '@/store/slices/wizard/tests/mockWizardState';

import { clearUnsupportedRegistration } from '../listeners';
import { emptyImageModeState, emptyPackageModeState } from '../output/state';
import { emptyAapState } from '../registration/state';

const createState = (
  mode: 'image' | 'package',
  registration: WizardState['registration'] = initialState.registration,
) =>
  createMockState({
    output: mode === 'image' ? emptyImageModeState : emptyPackageModeState,
    registration,
  });

describe('clearUnsupportedRegistration', () => {
  it('resets satellite registration when switching to image mode', () => {
    const listenerApi = createListenerApi(
      createState('image', emptySatelliteState),
    );

    clearUnsupportedRegistration({} as never, listenerApi as never);

    expect(listenerApi.dispatch).toHaveBeenCalledWith(
      changeRegistrationType(initialState.registration.type),
    );
  });

  it('disables AAP registration when switching to image mode', () => {
    const listenerApi = createListenerApi(
      createState('image', {
        ...emptyRegistrationState,
        aap: emptyAapState,
      }),
    );

    clearUnsupportedRegistration({} as never, listenerApi as never);

    expect(listenerApi.dispatch).toHaveBeenCalledWith(changeAapEnabled(false));
  });

  it('leaves the registration untouched in package mode', () => {
    const listenerApi = createListenerApi(
      createState('package', {
        ...emptySatelliteState,
        aap: emptyAapState,
      }),
    );

    clearUnsupportedRegistration({} as never, listenerApi as never);

    expect(listenerApi.dispatch).not.toHaveBeenCalled();
  });

  it('does not reset a supported registration in image mode', () => {
    const listenerApi = createListenerApi(
      createState('image', emptyRegistrationState),
    );

    clearUnsupportedRegistration({} as never, listenerApi as never);

    expect(listenerApi.dispatch).not.toHaveBeenCalled();
  });
});
