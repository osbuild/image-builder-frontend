import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { emptyAapState, emptySatelliteState, initialState } from './state';
import { RegistrationType } from './types';

import { initializeWizard, loadWizardState } from '../actions';

export const registrationSlice = createSlice({
  name: 'wizard/registration',
  initialState,
  reducers: {
    changeServerUrl: (state, action: PayloadAction<string>) => {
      if (state.type !== 'register-now') return;
      state.serverUrl = action.payload;
    },
    changeBaseUrl: (state, action: PayloadAction<string>) => {
      if (state.type !== 'register-now') return;
      state.baseUrl = action.payload;
    },
    changeRhc: (state, action: PayloadAction<boolean>) => {
      if (state.type !== 'register-now') return;
      state.rhc = action.payload;

      if (action.payload) {
        // NOTE: insights needs to be enabled for rhc to be enabled
        state.insights = action.payload;
      }
    },
    changeInsights: (state, action: PayloadAction<boolean>) => {
      if (state.type !== 'register-now') return;
      if (!action.payload) {
        state.rhc = action.payload;
      }

      // NOTE: insights needs to be enabled for rhc to be enabled
      state.insights = action.payload;
    },
    changeProxy: (state, action: PayloadAction<string | undefined>) => {
      if (state.type !== 'register-now') return;
      state.proxy = action.payload;
    },
    changeRegistrationType: (
      state,
      action: PayloadAction<RegistrationType>,
    ) => {
      if (state.type === action.payload) return;

      const aap = state.aap;
      if (action.payload === 'register-later') {
        return { aap, type: action.payload };
      }

      if (action.payload === 'register-satellite') {
        return { ...emptySatelliteState, aap };
      }

      return { ...initialState, aap };
    },
    changeSatelliteRegistrationCommand: (
      state,
      action: PayloadAction<string>,
    ) => {
      if (state.type !== 'register-satellite') return;
      state.command = action.payload;
    },
    changeSatelliteCaCertificate: (state, action: PayloadAction<string[]>) => {
      if (state.type !== 'register-satellite') return;
      state.caCerts = action.payload;
    },
    changeAapEnabled: (state, action: PayloadAction<boolean>) => {
      if (!action.payload) {
        state.aap = undefined;
        return;
      }
      state.aap = emptyAapState;
    },
    changeAapCallbackUrl: (state, action: PayloadAction<string>) => {
      if (!state.aap) {
        state.aap = {
          ...emptyAapState,
          callbackUrl: action.payload,
        };
        return;
      }
      state.aap.callbackUrl = action.payload;
    },
    changeAapHostConfigKey: (state, action: PayloadAction<string>) => {
      if (!state.aap) {
        state.aap = {
          ...emptyAapState,
          hostConfigKey: action.payload,
        };
        return;
      }
      state.aap.hostConfigKey = action.payload;
    },
    changeAapTlsCertificateAuthority: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      if (!state.aap) {
        state.aap = {
          ...emptyAapState,
          tlsCertificateAuthority: action.payload,
        };
        return;
      }
      state.aap.tlsCertificateAuthority = action.payload;
    },
    changeAapTlsConfirmation: (state, action: PayloadAction<boolean>) => {
      if (!state.aap) {
        state.aap = {
          ...emptyAapState,
          skipTlsVerification: action.payload,
        };
        return;
      }
      state.aap.skipTlsVerification = action.payload;
    },
    changeActivationKey: (state, action: PayloadAction<string>) => {
      if (state.type !== 'register-now') return;
      state.activationKey = action.payload;
    },
    changeOrgId: (state, action: PayloadAction<string>) => {
      if (state.type !== 'register-now') return;
      state.orgId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // we need to add these cases so that the submodule slice also
      // reacts to the top-level initialize and loadWizardState calls
      .addCase(initializeWizard, () => initialState)
      .addCase(
        loadWizardState,
        // Payload may lack `registration` if loading a blueprint serialised before
        // this subslice existed, so fall back defensively despite the type.
        (_state, action) =>
          (action.payload as Partial<typeof action.payload>).registration ??
          initialState,
      );
  },
});

export const {
  changeServerUrl,
  changeBaseUrl,
  changeProxy,
  changeRhc,
  changeInsights,
  changeRegistrationType,
  changeActivationKey,
  changeOrgId,
  changeSatelliteRegistrationCommand,
  changeSatelliteCaCertificate,
  changeAapEnabled,
  changeAapCallbackUrl,
  changeAapHostConfigKey,
  changeAapTlsCertificateAuthority,
  changeAapTlsConfirmation,
} = registrationSlice.actions;
