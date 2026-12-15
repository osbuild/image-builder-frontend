import z from 'zod';

import { BootcDistributionItem, Distributions } from '@/store/api/backend';

import {
  architectureLiteral,
  edgeTypeLiteral,
  imageSourceLiteral,
  imageTypeLiteral,
  miscFormatsLiteral,
  privateCloudLiteral,
  publicCloudLiteral,
  rhelDistributionLiteral,
  supportedImageTypeLiteral,
} from './schemas';

export type Architecture = z.infer<typeof architectureLiteral>;

export type ImageType = z.infer<typeof imageTypeLiteral>;
export type PublicCloudType = z.infer<typeof publicCloudLiteral>;
export type PrivateCloudType = z.infer<typeof privateCloudLiteral>;
export type EdgeType = z.infer<typeof edgeTypeLiteral>;
export type SupportedImageTypes = z.infer<typeof supportedImageTypeLiteral>;
export type MiscFormatType = z.infer<typeof miscFormatsLiteral>;

export type ImageSourceType = z.infer<typeof imageSourceLiteral>;

export type RhelDistribution = z.infer<typeof rhelDistributionLiteral>;

type OutputBase = {
  architecture: Architecture;
  distribution: Distributions;
  imageTypes: SupportedImageTypes[];
};

export type PackageMode = OutputBase & { mode: 'package' };
export type ImageMode = OutputBase & {
  mode: 'image';
  type: 'official' | 'local';
  reference: string;
  isoPayloadReference?: string | undefined;
  // TODO: we're copying the API result into the
  // store which isn't ideal, we should re-think this
  bootcDistributions: BootcDistributionItem[];
};

export type OutputSlice = PackageMode | ImageMode;
