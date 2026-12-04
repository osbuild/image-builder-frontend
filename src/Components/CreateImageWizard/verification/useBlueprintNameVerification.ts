import { UNIQUE_VALIDATION_DELAY } from '@/constants';
import { useGetBlueprintsQuery } from '@/store/api/backend';
import { useAppSelector } from '@/store/hooks';
import {
  selectBlueprintId,
  selectBlueprintName,
  type ValidationIssue,
  type VerificationResult,
} from '@/store/slices/wizard';
import useDebounce from '@/Utilities/useDebounce';

import { isBlueprintNameValid } from '../validators';

export const useBlueprintNameVerification = (): VerificationResult => {
  const name = useAppSelector(selectBlueprintName);
  const blueprintId = useAppSelector(selectBlueprintId);
  const nameValid = isBlueprintNameValid(name);
  const debouncedName = useDebounce(name, UNIQUE_VALIDATION_DELAY);
  const isDebouncing = debouncedName !== name;

  const { currentData, isFetching, isError } = useGetBlueprintsQuery(
    { name: debouncedName },
    { skip: !nameValid || isDebouncing },
  );

  if (!nameValid) {
    return { pending: false, errors: [], blocking: false };
  }

  const pending = isDebouncing || isFetching;
  const errors: ValidationIssue[] = [];
  if (
    !pending &&
    !isError &&
    currentData?.data.some(({ id }) => id !== blueprintId)
  ) {
    errors.push({
      message: 'Blueprint with this name already exists',
      path: ['details', 'blueprint', 'name'],
    });
  }

  return { pending, errors, blocking: pending || errors.length > 0 };
};
