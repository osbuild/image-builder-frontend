import z from 'zod';

import { supportedImageTypeLiteral } from './enums';
import {
  architectureLiteral,
  distributionLiteral,
  imageSourceLiteral,
} from './literals';

export const imageTypeListSchema = z
  .array(supportedImageTypeLiteral)
  .min(1, 'Target environments cannot be empty')
  .max(1, 'Multi-target blueprints are no longer supported');

const baseOutputSchema = z.object({
  imageTypes: imageTypeListSchema,
  architecture: architectureLiteral,
  distribution: distributionLiteral,
});

export const packageModeSchema = baseOutputSchema.extend({
  mode: z.literal('package'),
});

export const bootcDistributionSchema = z.object({
  distro: z.string(),
  name: z.string(),
  type: z.string(),
  arch: z.string(),
  reference: z.string(),
  iso_payload_reference: z.array(z.string()).optional(),
});

export const imageModeSchema = baseOutputSchema
  .extend({
    mode: z.literal('image'),
    reference: z
      .string()
      .min(1, 'Image reference is required for image mode images'),
    isoPayloadReference: z.string().optional(),
    bootcDistributions: z.array(bootcDistributionSchema),
    type: imageSourceLiteral,
  })
  // NOTE: we're not adding this check at the field level since
  // it is still valid internally for some typechecks. However,
  // it has not been enabled yet, so this check gates this and
  // ensures that if local is actually passed, we block on it
  .refine(
    (slice) => slice.type !== 'local',
    'Local image types are currently unsupported',
  );

export const outputSliceSchema = z.discriminatedUnion('mode', [
  packageModeSchema,
  imageModeSchema,
]);
