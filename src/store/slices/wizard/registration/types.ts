import z from 'zod';

import {
  registerNowSchema,
  registerSatelliteSchema,
  registrationSliceSchema,
} from './schemas';

export type RegistrationType = RegistrationSlice['type'];

export type AapRegistration = {
  callbackUrl: string;
  hostConfigKey: string;
  tlsCertificateAuthority?: string | undefined;
  skipTlsVerification?: boolean | undefined;
};

export type SatelliteRegistration = z.output<typeof registerSatelliteSchema>;
export type RegistrationOptions = z.infer<typeof registerNowSchema>;

export type RegistrationSlice = z.output<typeof registrationSliceSchema> & {
  aap?: AapRegistration | undefined;
};
