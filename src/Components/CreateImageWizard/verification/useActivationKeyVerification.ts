import { skipToken } from '@reduxjs/toolkit/query';

import { useShowActivationKeyQuery } from '@/store/api/rhsm';
import { useAppSelector } from '@/store/hooks';
import { selectIsOnPremise } from '@/store/slices/env';
import {
  selectActivationKey,
  validateActivationKey,
  ValidationIssue,
  type VerificationResult,
} from '@/store/slices/wizard';

export const useActivationKeyVerification = (): VerificationResult => {
  const isOnPremise = useAppSelector(selectIsOnPremise);
  // The selector returns undefined outside register-now.
  const key = useAppSelector(selectActivationKey);
  const shouldCheck =
    !isOnPremise &&
    key !== undefined &&
    validateActivationKey(key).errors.length === 0;

  const { isFetching, isError } = useShowActivationKeyQuery(
    shouldCheck ? { name: key } : skipToken,
  );

  const errors: ValidationIssue[] = [];
  if (isError) {
    errors.push({
      message: 'Invalid activation key',
      path: ['registration', 'activationKey'],
    });
  }

  return {
    pending: isFetching,
    blocking: isFetching || errors.length > 0,
    errors,
  };
};
