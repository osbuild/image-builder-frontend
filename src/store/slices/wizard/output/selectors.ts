import { createSelector } from '@reduxjs/toolkit';

import { RootState } from '@/store';
import { BootcDistributionItem } from '@/store/api/backend';
import { isKnownImageRef } from '@/store/api/backend/onprem/constants';

const EMPTY_BOOTC_DISTRIBUTIONS: BootcDistributionItem[] = [];

export const selectImageOutputMode = (state: RootState) => {
  return state.wizard.output.mode;
};

export const selectImageReference = (state: RootState) => {
  if (state.wizard.output.mode === 'package') return undefined;
  return state.wizard.output.reference;
};

export const selectImageSourceType = (state: RootState) => {
  if (state.wizard.output.mode === 'package') return undefined;
  return state.wizard.output.type;
};

export const selectIsoPayloadReference = (state: RootState) => {
  if (state.wizard.output.mode === 'package') return undefined;
  return state.wizard.output.isoPayloadReference;
};

export const selectBootcDistributions = (state: RootState) => {
  if (state.wizard.output.mode === 'package') return EMPTY_BOOTC_DISTRIBUTIONS;
  return state.wizard.output.bootcDistributions;
};

export const selectArchitecture = (state: RootState) => {
  return state.wizard.output.architecture;
};

export const selectDistribution = (state: RootState) => {
  return state.wizard.output.distribution;
};

export const selectImageTypes = (state: RootState) => {
  return state.wizard.output.imageTypes;
};

// Derived selector for checking if we're in image mode
export const selectIsImageMode = createSelector(
  [selectImageOutputMode],
  (mode) => mode === 'image',
);

export const selectIsOfficialImage = createSelector(
  selectImageReference,
  (imageSource) => !!imageSource && isKnownImageRef(imageSource),
);

export const selectOutputSlice = (state: RootState) => {
  return state.wizard.output;
};
