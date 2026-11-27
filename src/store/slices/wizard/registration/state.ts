import {
  AapRegistration,
  RegistrationOptions,
  RegistrationSlice,
  SatelliteRegistration,
} from './types';

export const emptyAapState: AapRegistration = {
  callbackUrl: '',
  hostConfigKey: '',
};

export const emptySatelliteState: SatelliteRegistration = {
  type: 'register-satellite',
  command: '',
  caCerts: [],
};

export const emptyRegistrationState: RegistrationOptions = {
  type: 'register-now',
  serverUrl: '',
  baseUrl: '',
  activationKey: '',
  orgId: '',
  insights: true,
  rhc: !process.env.IS_ON_PREMISE,
};

export const initialState: RegistrationSlice = emptyRegistrationState;
