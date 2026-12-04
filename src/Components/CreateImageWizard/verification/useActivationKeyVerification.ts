import { skipToken } from '@reduxjs/toolkit/query';

import { useCustomizationRestrictions } from '@/store/api/distributions';
import { useShowActivationKeyQuery } from '@/store/api/rhsm';
import { useAppSelector } from '@/store/hooks';
import { selectIsOnPremise } from '@/store/slices/env';
import {
  selectActivationKey,
  selectImageTypes,
  ValidationIssue,
  type VerificationResult,
} from '@/store/slices/wizard';

export const useActivationKeyVerification = (): VerificationResult => {
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const key = useAppSelector(selectActivationKey);
  const selectedImageTypes = useAppSelector(selectImageTypes);
  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes,
  });

  const shouldCheck =
    !isOnPremise &&
    !restrictions.registration.shouldHide &&
    key !== undefined &&
    key.trim().length > 0;

  const { isFetching, isError } = useShowActivationKeyQuery(
    shouldCheck ? { name: key } : skipToken,
  );

  if (!shouldCheck) {
    return { pending: false, errors: [], invalid: false };
  }

  const errors: ValidationIssue[] = [];
  if (isError) {
    errors.push({
      message: 'Invalid activation key',
      path: ['registration', 'activationKey'],
    });
  }

  return {
    pending: isFetching,
    invalid: isFetching || errors.length > 0,
    errors,
  };
};
