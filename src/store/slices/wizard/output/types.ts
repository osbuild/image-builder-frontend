import z from 'zod';

import {
  BootcDistributionItem,
  Distributions,
  ImageTypes,
} from '@/store/api/backend';

import {
  EDGE_TYPES,
  PRIVATE_CLOUD_TYPES,
  PUBLIC_CLOUD_TYPES,
} from './constants';
import {
  architectureLiteral,
  imageSourceLiteral,
  rhelDistributionLiteral,
} from './schemas';

export type Architecture = z.infer<typeof architectureLiteral>;

export type PublicCloudType = (typeof PUBLIC_CLOUD_TYPES)[number];
export type PrivateCloudType = (typeof PRIVATE_CLOUD_TYPES)[number];
export type EdgeType = (typeof EDGE_TYPES)[number];

export type SupportedImageTypes = Exclude<ImageTypes, EdgeType>;

export type MiscFormatType = Exclude<
  SupportedImageTypes,
  PublicCloudType | PrivateCloudType
>;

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
