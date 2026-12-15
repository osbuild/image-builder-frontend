import {
  architectureLiteral,
  edgeTypeLiteral,
  imageTypeLiteral,
  privateCloudLiteral,
  publicCloudLiteral,
  rhelDistributionLiteral,
  supportedImageTypeLiteral,
} from './schemas';
import type {
  Architecture,
  EdgeType,
  ImageType,
  PrivateCloudType,
  PublicCloudType,
  RhelDistribution,
  SupportedImageTypes,
} from './types';

export const isImageType = (key: string): key is ImageType => {
  return imageTypeLiteral.safeParse(key).success;
};

export const isRhel = (distro: unknown): distro is RhelDistribution => {
  return rhelDistributionLiteral.safeParse(distro).success;
};

export const isPublicCloud = (env: string): env is PublicCloudType => {
  return publicCloudLiteral.safeParse(env).success;
};

export const isPrivateCloud = (env: string): env is PrivateCloudType => {
  return privateCloudLiteral.safeParse(env).success;
};

export const isEdgeType = (env: string): env is EdgeType => {
  return edgeTypeLiteral.safeParse(env).success;
};

export const isSupportedImageType = (
  env: string,
): env is SupportedImageTypes => {
  return supportedImageTypeLiteral.safeParse(env).success;
};

export const isSupportedArchitecture = (arch: string): arch is Architecture => {
  return architectureLiteral.safeParse(arch).success;
};
