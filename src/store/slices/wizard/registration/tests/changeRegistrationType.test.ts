import { describe, expect, it } from 'vitest';

import { changeRegistrationType, registrationSlice } from '../slice';
import {
  emptyAapState,
  emptyRegistrationState,
  emptySatelliteState,
} from '../state';
import type { RegistrationSlice } from '../types';

const populatedState: RegistrationSlice = {
  ...emptyRegistrationState,
  activationKey: 'old-key',
  orgId: '1234',
  aap: {
    ...emptyAapState,
    callbackUrl: 'https://example.com',
  },
};

describe('changeRegistrationType', () => {
  it('clears method-specific values when switching to register later', () => {
    const state = registrationSlice.reducer(
      populatedState,
      changeRegistrationType('register-later'),
    );

    expect(state).toStrictEqual({
      type: 'register-later',
      aap: populatedState.aap,
    });
  });

  it('reinitializes registration options when switching to register now', () => {
    const state = registrationSlice.reducer(
      { type: 'register-later', aap: populatedState.aap },
      changeRegistrationType('register-now'),
    );

    expect(state).toStrictEqual({
      ...emptyRegistrationState,
      aap: populatedState.aap,
    });
  });

  it('reinitializes satellite values when switching to satellite registration', () => {
    const state = registrationSlice.reducer(
      populatedState,
      changeRegistrationType('register-satellite'),
    );

    expect(state).toStrictEqual({
      ...emptySatelliteState,
      aap: populatedState.aap,
    });
  });

  it('does not clear values when the registration type is unchanged', () => {
    const currentState = populatedState;
    const state = registrationSlice.reducer(
      currentState,
      changeRegistrationType('register-now'),
    );

    expect(state).toEqual(currentState);
  });
});
