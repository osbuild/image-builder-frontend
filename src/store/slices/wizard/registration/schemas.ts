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

export const aapCallbackUrlSchema = z
  .string()
  .trim()
  .min(1, 'Callback URL is required')
  .pipe(z.httpUrl('Callback URL must be a valid URL'));

export const aapHostConfigKeySchema = z
  .string()
  .trim()
  .min(1, 'Host config key is required');

// NOTE: in contrast to satellite, aap expects a single string rather
// than an array of strings at the backend api level
export const aapTlsCertificateAuthoritySchema = caCertInputSchema.transform(
  (blocks) => blocks.join('\n'),
);

export const aapRegistrationSchema = z
  .object({
    callbackUrl: aapCallbackUrlSchema,
    hostConfigKey: aapHostConfigKeySchema,
    tlsCertificateAuthority: aapTlsCertificateAuthoritySchema.optional(),
    skipTlsVerification: z.boolean().optional(),
  })
  .superRefine(
    (
      {
        callbackUrl: url,
        tlsCertificateAuthority: ca,
        skipTlsVerification: skipTls,
      },
      ctx,
    ) => {
      if (ca) return;

      if (url.startsWith('http:')) {
        ctx.addIssue({
          code: 'custom',
          path: ['tlsCertificateAuthority'],
          message: 'HTTP URL requires a custom TLS certificate',
        });
        return;
      }

      if (skipTls) return;
      if (url.startsWith('https:')) {
        ctx.addIssue({
          code: 'custom',
          path: ['tlsCertificateAuthority'],
          message:
            'HTTPS URL requires either a custom TLS certificate or confirmation that no custom certificate is needed',
        });
      }
    },
  );

const baseStateSchema = z.object({
  aap: aapRegistrationSchema.optional(),
});

export const registerLaterSchema = baseStateSchema.extend({
  type: z.literal('register-later'),
});

export const registerSatelliteSchema = baseStateSchema.extend({
  type: z.literal('register-satellite'),
  command: satelliteCommandSchema,
  caCerts: caCertStateSchema,
});

export const registerNowSchema = baseStateSchema.extend({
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
