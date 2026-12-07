import { useAppSelector } from '@/store/hooks';
import {
  selectForceShowErrors,
  type ValidationIssue,
} from '@/store/slices/wizard';

export const useMergeErrors = (
  validationErrors: ValidationIssue[],
  verificationErrors: ValidationIssue[],
  isApplicable = true,
) => {
  const forceShowErrors = useAppSelector(selectForceShowErrors);

  if (!isApplicable) {
    return { errors: [], message: undefined };
  }

  const errors =
    validationErrors.length > 0 ? validationErrors : verificationErrors;
  return {
    errors,
    message: forceShowErrors ? errors[0]?.message : undefined,
  };
};
