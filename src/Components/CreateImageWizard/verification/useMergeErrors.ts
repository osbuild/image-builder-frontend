import { useAppSelector } from '@/store/hooks';
import {
  selectForceShowErrors,
  type ValidationIssue,
} from '@/store/slices/wizard';

export const useMergeErrors = (
  validationErrors: ValidationIssue[],
  verificationErrors: ValidationIssue[],
  isApplicable = true,
): string | undefined => {
  const forceShowErrors = useAppSelector(selectForceShowErrors);

  if (!forceShowErrors || !isApplicable) {
    return undefined;
  }

  if (validationErrors.length > 0) {
    return validationErrors[0].message;
  }

  return verificationErrors[0]?.message;
};
