import { ImageTypeInfo } from '@/store/api/backend';

import { CustomizationType } from './types';

export const ALL_CUSTOMIZATIONS = [
  'packages',
  'repositories',
  'filesystem',
  'kernel',
  'timezone',
  'locale',
  'firewall',
  'services',
  'hostname',
  'firstboot',
  'openscap',
  'registration',
  'users',
  'fips',
  'aap',
  'installer',
] as const satisfies readonly CustomizationType[];

// Mapping backend naming of customizations to frontend naming.
// A single backend key can map to multiple frontend customization types.
export const BACKEND_TO_FRONTEND_OPTIONS: Record<
  string,
  CustomizationType | CustomizationType[]
> = {
  packages: 'packages',
  'customizations.filesystem': 'filesystem',
  'customizations.kernel': 'kernel',
  'customizations.kernel.name': 'kernel',
  'customizations.kernel.append': 'kernel',
  'customizations.timezone': 'timezone',
  'customizations.locale': 'locale',
  'customizations.firewall': 'firewall',
  'customizations.services': 'services',
  'customizations.hostname': 'hostname',
  'customizations.openscap': 'openscap',
  'customizations.repositories': 'repositories',
  'customizations.user': 'users',
  'customizations.rhsm': 'registration',
  'customizations.fips': 'fips',
  'customizations.files': ['firstboot', 'aap'],
  'customizations.installer': 'installer',
};

export const DISTRO_DETAILS: Record<string, ImageTypeInfo> = {
  aws: {
    name: 'aws',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  azure: {
    name: 'azure',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  vhd: {
    name: 'vhd',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  gcp: {
    name: 'gcp',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  'guest-image': {
    name: 'guest-image',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  'image-installer': {
    name: 'image-installer',
    supported_blueprint_options: [
      // image-installer has everything but filesystem
      ...ALL_CUSTOMIZATIONS.filter((c) => c !== 'filesystem'),
    ],
  },
  'bootable-container-iso': {
    name: 'bootable-container-iso',
    supported_blueprint_options: [],
  },
  vsphere: {
    name: 'vsphere',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  'vsphere-ova': {
    name: 'vsphere-ova',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  wsl: {
    name: 'wsl',
    supported_blueprint_options: [
      // wsl has everything but filesystem, openscap & kernel
      ...ALL_CUSTOMIZATIONS.filter(
        (c) =>
          c !== 'filesystem' &&
          c !== 'kernel' &&
          c !== 'openscap' &&
          c !== 'installer',
      ),
    ],
  },
  ami: {
    name: 'ami',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  oci: {
    name: 'oci',
    supported_blueprint_options: [...ALL_CUSTOMIZATIONS].filter(
      (c) => c !== 'installer',
    ),
  },
  'network-installer': {
    name: 'network-installer',
    supported_blueprint_options: ['locale', 'fips'],
  },
  'pxe-tar-xz': {
    name: 'pxe-tar-xz',
    supported_blueprint_options: [
      // pxe boot has everything but filesystem
      ...ALL_CUSTOMIZATIONS.filter(
        (c) => c !== 'filesystem' && c !== 'installer',
      ),
    ],
  },
};
