import z from 'zod';

import {
  aapRegistrationSchema,
  registerNowSchema,
  registerSatelliteSchema,
  registrationSliceSchema,
} from './schemas';

export type RegistrationType = RegistrationSlice['type'];

export type AapRegistration = z.infer<typeof aapRegistrationSchema>;
export type SatelliteRegistration = z.output<typeof registerSatelliteSchema>;
export type RegistrationOptions = z.infer<typeof registerNowSchema>;

export type RegistrationSlice = z.output<typeof registrationSliceSchema>;
