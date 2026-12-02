import { useAppSelector } from '@/store/hooks';
import { selectHasPendingInputs } from '@/store/slices';

import { useActivationKeyVerification } from './useActivationKeyVerification';
import { useBlueprintNameVerification } from './useBlueprintNameVerification';
import { useFilesystemVerification } from './useFilesystemVerification';
import { useImagePullVerification } from './useImagePullVerification';

export const useWizardVerification = () => {
  // base settings
  const nameVerification = useBlueprintNameVerification();
  const imagePullVerification = useImagePullVerification();
  const activationKeyVerification = useActivationKeyVerification();

  // advanced settings
  const filesystemVerification = useFilesystemVerification();

  // NOTE: this is not technically verification... but it's not `validation`
  // either. So it makes sense to put it here since it can and should block
  // wizard navigation
  const hasPendingInputs = useAppSelector(selectHasPendingInputs);

  const base = {
    pending:
      nameVerification.pending ||
      imagePullVerification.pending ||
      activationKeyVerification.pending,
    invalid:
      nameVerification.invalid ||
      imagePullVerification.invalid ||
      activationKeyVerification.invalid ||
      hasPendingInputs,
    errors: [
      ...nameVerification.errors,
      ...imagePullVerification.errors,
      ...activationKeyVerification.errors,
    ],
  };

  const advanced = {
    pending: filesystemVerification.pending,
    invalid: filesystemVerification.invalid || hasPendingInputs,
    errors: filesystemVerification.errors,
  };

  return { base, advanced };
};
