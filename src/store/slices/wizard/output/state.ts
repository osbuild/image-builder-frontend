import { RHEL_10, X86_64 } from '@/constants';

import { ImageMode, OutputSlice, PackageMode } from './types';

export const emptyImageModeState: ImageMode = {
  mode: 'image',
  architecture: X86_64,
  distribution: RHEL_10,
  imageTypes: [],
  bootcDistributions: [],
  type: 'official',
  reference: '',
};

export const emptyPackageModeState: PackageMode = {
  mode: 'package',
  architecture: X86_64,
  distribution: RHEL_10,
  imageTypes: [],
};

export const initialState: OutputSlice = emptyPackageModeState;
