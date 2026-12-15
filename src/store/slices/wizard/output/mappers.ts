import { createSelector } from '@reduxjs/toolkit';

import {
  selectBootcDistributions,
  selectImageOutputMode,
  selectImageReference,
  selectImageTypes,
  selectIsoPayloadReference,
} from './selectors';

const mapBootcReference = createSelector(
  [
    selectImageOutputMode,
    selectImageTypes,
    selectImageReference,
    selectBootcDistributions,
  ],
  (mode, imageTypes, imageSource, distributions) => {
    if (mode !== 'image') return;
    if (imageSource) {
      const selectedDistro = distributions.find(
        (d) => d.reference === imageSource,
      );

      if (selectedDistro && imageTypes.length > 0) {
        const match = distributions.find(
          (d) => d.name === selectedDistro.name && d.type === imageTypes[0],
        );
        if (match) {
          return match.reference;
        }
      }

      return imageSource;
    }

    return undefined;
  },
);

const mapPayloadReference = createSelector(
  [selectImageTypes, selectIsoPayloadReference],
  (imageTypes, isoPayloadRef) => {
    if (imageTypes[0] !== 'bootable-container-iso' || !isoPayloadRef) {
      return undefined;
    }

    return { iso_payload_reference: isoPayloadRef };
  },
);

export const mapBootcOptions = createSelector(
  [mapBootcReference, mapPayloadReference],
  (bootcReference, payloadReference) => {
    if (!bootcReference) {
      return undefined;
    }

    return {
      bootc: {
        reference: bootcReference,
        ...payloadReference,
      },
    };
  },
);
