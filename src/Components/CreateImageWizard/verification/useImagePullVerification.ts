import { skipToken } from '@reduxjs/toolkit/query';

import {
  useGetImageExistsQuery,
  useGetRegistryAuthStatusQuery,
} from '@/store/api/backend';
import { IMAGE_REGISTRY_HOST } from '@/store/api/backend/onprem/constants';
import { useAppSelector } from '@/store/hooks';
import { selectIsOnPremise } from '@/store/slices/env';
import {
  selectImageReference,
  selectIsImageMode,
  selectIsOfficialImage,
  selectIsoPayloadReference,
  type VerificationResult,
} from '@/store/slices/wizard';

export const useImagePullVerification = (): VerificationResult => {
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const isImageMode = useAppSelector(selectIsImageMode);
  const isOfficialImage = useAppSelector(selectIsOfficialImage);
  const imageSource = useAppSelector(selectImageReference);
  // The container installer also needs its payload image in local storage.
  const isoPayloadReference = useAppSelector(selectIsoPayloadReference);
  const shouldCheck =
    isOnPremise && isImageMode && isOfficialImage && !!imageSource;

  const { currentData: imageExists, isFetching: isImageFetching } =
    useGetImageExistsQuery(
      shouldCheck ? { reference: imageSource } : skipToken,
    );

  const { currentData: payloadExists, isFetching: isPayloadFetching } =
    useGetImageExistsQuery(
      shouldCheck && isoPayloadReference
        ? { reference: isoPayloadReference }
        : skipToken,
    );

  const { data: authStatus } = useGetRegistryAuthStatusQuery(undefined, {
    skip: !shouldCheck,
  });

  if (!shouldCheck) {
    return { pending: false, errors: [], invalid: false };
  }

  if (isImageFetching || isPayloadFetching) {
    return { pending: true, errors: [], invalid: true };
  }

  if (
    imageExists === true &&
    (!isoPayloadReference || payloadExists === true)
  ) {
    return { pending: false, errors: [], invalid: false };
  }

  const container = imageExists === true ? 'Payload' : 'Bootc';
  const message =
    authStatus?.status === 'authenticated'
      ? `${container} container must be pulled before proceeding`
      : `${container} container is not in local storage. Log in to ${IMAGE_REGISTRY_HOST} to pull it.`;

  return {
    pending: false,
    errors: [{ message, path: ['output', 'reference'] }],
    invalid: true,
  };
};
