import { isKnownImageRef } from '@/store/api/backend/onprem/constants';

import { initialState } from './state';
import { isSupportedImageType } from './typeguards';
import { ImageSourceType, OutputSlice } from './types';
import { getLatestRelease } from './utilities';

import { RequestLike } from '../types';

const parseArchitecture = ({
  image_requests,
}: RequestLike): OutputSlice['architecture'] => {
  if (!image_requests || image_requests.length === 0) {
    return initialState.architecture;
  }

  return image_requests[0].architecture;
};

const parseDistribution = ({
  distribution,
}: RequestLike): OutputSlice['distribution'] => {
  if (!distribution) {
    return initialState.distribution;
  }

  return getLatestRelease(distribution);
};

const parseImageTypes = ({
  image_requests,
}: RequestLike): OutputSlice['imageTypes'] => {
  if (!image_requests || image_requests.length === 0) {
    return initialState.imageTypes;
  }

  return image_requests.map((ir) => ir.image_type).filter(isSupportedImageType);
};

const parseImageReference = ({ bootc }: RequestLike): string => {
  if (!bootc) {
    return '';
  }

  return bootc.reference;
};

const parseIsoPayloadRef = ({ bootc }: RequestLike): string | undefined => {
  if (!bootc) {
    return undefined;
  }

  return bootc.iso_payload_reference;
};

const parseImageSourceType = ({ bootc }: RequestLike): ImageSourceType => {
  if (!process.env.IS_ON_PREMISE || !bootc?.reference) {
    return 'official';
  }

  if (!isKnownImageRef(bootc.reference)) {
    return 'local';
  }

  return 'official';
};

export const parseOutputFromRequest = (request: RequestLike): OutputSlice => {
  const base = {
    architecture: parseArchitecture(request),
    distribution: parseDistribution(request),
    imageTypes: parseImageTypes(request),
  };

  if (request.bootc === undefined) {
    return {
      ...base,
      mode: 'package',
    };
  }

  return {
    ...base,
    mode: 'image',
    reference: parseImageReference(request),
    type: parseImageSourceType(request),
    isoPayloadReference: parseIsoPayloadRef(request),
    bootcDistributions: [],
  };
};
