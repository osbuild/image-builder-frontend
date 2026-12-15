import z from 'zod';

import { ImageTypes } from '@/store/api/backend';

export const publicCloudLiteral = z.enum([
  'aws',
  'ami',
  'azure',
  'gcp',
  'oci',
  'vhd',
]);

export const privateCloudLiteral = z.enum(['vsphere', 'vsphere-ova']);

export const edgeTypeLiteral = z.enum([
  'edge-commit',
  'edge-installer',
  'rhel-edge-commit',
  'rhel-edge-installer',
]);

export const imageTypeLiteral = z.enum([
  'aws',
  'azure',
  'bootable-container-iso',
  'edge-commit',
  'edge-installer',
  'gcp',
  'guest-image',
  'image-installer',
  'network-installer',
  'oci',
  'pxe-tar-xz',
  'vsphere',
  'vsphere-ova',
  'wsl',
  'ami',
  'rhel-edge-commit',
  'rhel-edge-installer',
  'vhd',
] as ImageTypes[]);

export const supportedImageTypeLiteral = imageTypeLiteral.exclude(
  edgeTypeLiteral.options,
);

const cloudLiterals = z.enum([
  ...publicCloudLiteral.options,
  ...privateCloudLiteral.options,
]);

export const miscFormatsLiteral = supportedImageTypeLiteral.exclude(
  cloudLiterals.options,
);
