import { createSelector } from '@reduxjs/toolkit';

import { RootState } from '@/store';

export const selectServerUrl = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return;
  return state.wizard.registration.serverUrl;
};

export const selectBaseUrl = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return;
  return state.wizard.registration.baseUrl;
};

export const selectProxy = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return;
  return state.wizard.registration.proxy;
};

export const selectRhc = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return false;
  return Boolean(state.wizard.registration.rhc);
};

export const selectInsights = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return false;
  return Boolean(state.wizard.registration.insights);
};

export const selectRegistrationType = (state: RootState) => {
  return state.wizard.registration.type;
};

export const selectActivationKey = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return;
  return state.wizard.registration.activationKey;
};

export const selectOrgId = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-now') return;
  return state.wizard.registration.orgId;
};

export const selectSatelliteRegistrationCommand = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-satellite') return;
  return state.wizard.registration.command;
};

export const selectSatelliteCaCertificates = (state: RootState) => {
  if (state.wizard.registration.type !== 'register-satellite') return;
  return state.wizard.registration.caCerts;
};

export const selectAapRegistration = (state: RootState) => {
  return state.wizard.registration.aap;
};

export const selectAapEnabled = (state: RootState) => {
  return state.wizard.registration.aap !== undefined;
};

export const selectAapCallbackUrl = (state: RootState) => {
  return state.wizard.registration.aap?.callbackUrl;
};

export const selectAapHostConfigKey = (state: RootState) => {
  return state.wizard.registration.aap?.hostConfigKey;
};

export const selectAapTlsCertificateAuthority = (state: RootState) => {
  return state.wizard.registration.aap?.tlsCertificateAuthority;
};

export const selectAapTlsConfirmation = (state: RootState) => {
  return state.wizard.registration.aap?.skipTlsVerification;
};

export const selectAapTlsConfigured = createSelector(
  [selectAapTlsCertificateAuthority],
  (certificate) => {
    return !!certificate;
  },
);

export const selectAapCallbackUrlProtocol = createSelector(
  [selectAapCallbackUrl],
  (url) => {
    if (!url) return false;

    try {
      const { protocol } = new URL(url);
      return protocol === 'https:';
    } catch {
      return false;
    }
  },
);

export const selectAapCARequired = createSelector(
  [selectAapCallbackUrlProtocol, selectAapTlsConfirmation],
  (protocol, tlsConfirmation) => {
    return !protocol || !tlsConfirmation;
  },
);

export const selectRegistrationSlice = (state: RootState) => {
  return state.wizard.registration;
};
