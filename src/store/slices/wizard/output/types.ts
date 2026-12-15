import z from 'zod';

import {
  architectureLiteral,
  distributionLiteral,
  edgeTypeLiteral,
  imageModeSchema,
  imageSourceLiteral,
  imageTypeLiteral,
  miscFormatsLiteral,
  outputSliceSchema,
  packageModeSchema,
  privateCloudLiteral,
  publicCloudLiteral,
  rhelDistributionLiteral,
  supportedImageTypeLiteral,
} from './schemas';

export type Architecture = z.infer<typeof architectureLiteral>;
export type Distribution = z.infer<typeof distributionLiteral>;

export type ImageType = z.infer<typeof imageTypeLiteral>;
export type PublicCloudType = z.infer<typeof publicCloudLiteral>;
export type PrivateCloudType = z.infer<typeof privateCloudLiteral>;
export type EdgeType = z.infer<typeof edgeTypeLiteral>;
export type SupportedImageTypes = z.infer<typeof supportedImageTypeLiteral>;
export type MiscFormatType = z.infer<typeof miscFormatsLiteral>;

export type ImageSourceType = z.infer<typeof imageSourceLiteral>;

export type RhelDistribution = z.infer<typeof rhelDistributionLiteral>;

export type ImageMode = z.infer<typeof imageModeSchema>;
export type PackageMode = z.infer<typeof packageModeSchema>;

export type OutputSlice = z.infer<typeof outputSliceSchema>;
