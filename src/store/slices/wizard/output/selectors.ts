import { createSelector } from '@reduxjs/toolkit';

import { RootState } from '@/store';
import { isKnownImageRef } from '@/store/api/backend/onprem/constants';

export const selectImageOutputMode = (state: RootState) => {
  return state.wizard.output.mode;
};

export const selectImageSource = (state: RootState) => {
  return state.wizard.output.imageSource;
};

export const selectImageSourceType = (state: RootState) => {
  return state.wizard.output.imageSourceType;
};

export const selectIsoPayloadReference = (state: RootState) => {
  return state.wizard.output.isoPayloadReference;
};

export const selectBootcDistributions = (state: RootState) => {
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
  selectImageSource,
  (imageSource) => !!imageSource && isKnownImageRef(imageSource),
);
