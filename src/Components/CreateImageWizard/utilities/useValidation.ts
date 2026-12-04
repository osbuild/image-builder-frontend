import { WIZARD_STEP_IDS, WizardStepId } from '@/constants';
import { useSecuritySummary } from '@/store/api/backend';
import { useCustomizationRestrictions } from '@/store/api/distributions/hooks';
import { useAppSelector } from '@/store/hooks';
import {
  selectBlueprintDescription,
  selectBlueprintMode,
  selectBlueprintName,
  selectCloudSlice,
  selectContentSlice,
  selectFilesystemSlice,
  selectHasPendingInputs,
  selectImageSource,
  selectImageTypes,
  selectIsImageMode,
  selectRegistrationSlice,
  selectSystem,
  selectUsersSlice,
  validateCloudSlice,
  validateContentSlice,
  validateFilesystemSlice,
  validateRegistrationSlice,
  validateSystemSlice,
  validateUsersSlice,
} from '@/store/slices/wizard';

import { isBlueprintNameValid } from '../validators';
import {
  useActivationKeyVerification,
  useBlueprintNameVerification,
  useImagePullVerification,
} from '../verification';

export type StepValidation = {
  errors: {
    [key: string]: string;
  };
  disabledNext: boolean;
  // An async check has not answered yet. Kept separate from disabledNext so a
  // step can wait for the answer instead of treating it as a validation error.
  isPending?: boolean;
};

type BlueprintValidation = {
  isValid: boolean;
  firstErrorStepId: WizardStepId | null;
};

export function useBlueprintValidation(): BlueprintValidation {
  const blueprintMode = useAppSelector(selectBlueprintMode);
  const details = useDetailsValidation();
  const imagePull = useImagePullVerification();
  const activationKeyVerification = useActivationKeyVerification();
  const targetEnvironments = useAppSelector(selectImageTypes);
  const isImageMode = useAppSelector(selectIsImageMode);
  const imageSource = useAppSelector(selectImageSource);

  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: targetEnvironments,
  });

  const cloud = useAppSelector(selectCloudSlice);
  const { errors: cloudErrors } = validateCloudSlice(cloud);

  const filesystem = useAppSelector(selectFilesystemSlice);
  const { filesystem: requiredFilesystem } = useSecuritySummary();
  const { errors: filesystemErrors } = validateFilesystemSlice(
    filesystem,
    blueprintMode,
    requiredFilesystem,
    restrictions.filesystem.shouldHide,
  );

  const system = useAppSelector(selectSystem);
  const { errors: systemErrors } = validateSystemSlice(system);

  const usersSlice = useAppSelector(selectUsersSlice);
  const { errors: usersErrors } = validateUsersSlice(
    usersSlice,
    restrictions.users.shouldHide,
  );

  const registrationSlice = useAppSelector(selectRegistrationSlice);
  const { errors: registrationErrors } = validateRegistrationSlice(
    registrationSlice,
    // we only need to pass `aap` here, we set register-later for
    // hidden registrations
    restrictions.aap.shouldHide,
  );

  const contentSlice = useAppSelector(selectContentSlice);
  const { errors: contentErrors } = validateContentSlice(contentSlice);

  const hasPendingInputs = useAppSelector(selectHasPendingInputs);

  const baseSettingsInvalid =
    targetEnvironments.length === 0 ||
    (isImageMode && !imageSource) ||
    details.disabledNext ||
    details.isPending ||
    activationKeyVerification.blocking ||
    registrationErrors.length > 0 ||
    contentErrors.length > 0 ||
    imagePull.blocking ||
    cloudErrors.length > 0 ||
    hasPendingInputs;

  const advancedSettingsInvalid =
    filesystemErrors.length > 0 ||
    systemErrors.length > 0 ||
    usersErrors.length > 0 ||
    hasPendingInputs;

  const isValid = !baseSettingsInvalid && !advancedSettingsInvalid;

  return {
    isValid,
    firstErrorStepId: !isValid
      ? baseSettingsInvalid
        ? WIZARD_STEP_IDS.BASE_SETTINGS
        : WIZARD_STEP_IDS.ADVANCED_SETTINGS
      : null,
  };
}

export function useIsBlueprintValid(): boolean {
  return useBlueprintValidation().isValid;
}

export function useDetailsValidation(): StepValidation {
  const name = useAppSelector(selectBlueprintName);
  const description = useAppSelector(selectBlueprintDescription);
  const nameVerification = useBlueprintNameVerification();

  let nameError = '';
  if (!name) {
    nameError = 'Blueprint name is required';
  } else if (!isBlueprintNameValid(name)) {
    nameError = 'Invalid blueprint name';
  } else {
    nameError = nameVerification.errors[0]?.message ?? '';
  }

  let descriptionError = '';
  const maxDescriptionLength = 250;
  if (description.length > maxDescriptionLength) {
    descriptionError = `Description is too long (max ${maxDescriptionLength} characters)`;
  }

  return {
    errors: {
      name: nameError,
      description: descriptionError,
    },
    disabledNext: !!nameError || !!descriptionError,
    // Reported separately from disabledNext: nothing is known to be wrong yet,
    // so the step should wait for the answer rather than report an error.
    isPending: nameVerification.pending,
  };
}
