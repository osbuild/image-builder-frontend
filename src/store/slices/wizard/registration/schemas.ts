import z from 'zod';

import { MAX_CERTIFICATE_BYTES } from './constants';
import {
  checkJwtToken,
  checkPemBlocks,
  decodeCertificateString,
  normalizeCertificates,
} from './utilities';

export const activationKeySchema = z
  .string()
  .trim()
  .min(1, 'Activation key is required');

export const orgIdSchema = z
  .string()
  .trim()
  .min(1, 'Organization ID is required')
  .refine(
    (value) => /^\d+$/.test(value),
    'Organization ID must be numeric only',
  );

// NOTE: this schema has diverging input/output types:
// input -> string
// output -> string[]
// This is because a certificate string could contain
// multiple certificates
export const caCertInputSchema = z
  .string()
  .refine(
    (text) =>
      text.length <= MAX_CERTIFICATE_BYTES &&
      new TextEncoder().encode(text).byteLength <= MAX_CERTIFICATE_BYTES,
    'Certificate must be no larger than 512 KB',
  )
  .trim()
  .transform(decodeCertificateString)
  .superRefine(checkPemBlocks)
  .transform(normalizeCertificates)
  .refine(
    (blocks) => blocks.length > 0,
    'Valid certificate must be present if you are registering Satellite',
  );

export const caCertStateSchema = z
  .array(caCertInputSchema)
  .transform((blocks) => blocks.flat())
  .refine(
    (certs) => certs.length > 0,
    'Valid certificate must be present if you are registering Satellite',
  );

export const satelliteCommandSchema = z
  .string()
  .trim()
  .refine((value) => value.length > 0, {
    error: 'Registration command is required',
    abort: true,
  })
  .superRefine(checkJwtToken);

export const registerLaterSchema = z.object({
  type: z.literal('register-later'),
});

export const registerSatelliteSchema = z.object({
  type: z.literal('register-satellite'),
  command: satelliteCommandSchema,
  caCerts: caCertStateSchema,
});

export const registerNowSchema = z.object({
  type: z.literal('register-now'),
  serverUrl: z.string(),
  baseUrl: z.string(),
  activationKey: activationKeySchema,
  orgId: orgIdSchema,
  rhc: z.boolean().default(true),
  insights: z.boolean().default(true),
  proxy: z.string().optional(),
});

export const registrationSliceSchema = z.discriminatedUnion('type', [
  registerLaterSchema,
  registerNowSchema,
  registerSatelliteSchema,
]);
