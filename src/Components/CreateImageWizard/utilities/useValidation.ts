import { WIZARD_STEP_IDS, WizardStepId } from '@/constants';
import { useCustomizationRestrictions } from '@/store/api/distributions/hooks';
import { useAppSelector } from '@/store/hooks';
import {
  selectCloudSlice,
  selectContentSlice,
  selectDetailsSlice,
  selectFilesystemSlice,
  selectImageOutputMode,
  selectImageTypes,
  selectOutputSlice,
  selectRegistrationSlice,
  selectSudoNopasswd,
  selectSystem,
  selectUsersSlice,
  validateCloudSlice,
  validateContentSlice,
  validateDetailsSlice,
  validateFilesystemSlice,
  validateInstallerSlice,
  validateOutputSlice,
  validateRegistrationSlice,
  validateSystemSlice,
  validateUsersSlice,
} from '@/store/slices/wizard';

import { useWizardVerification } from '../verification';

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
  const blueprintMode = useAppSelector(selectImageOutputMode);
  const verification = useWizardVerification();
  const targetEnvironments = useAppSelector(selectImageTypes);

  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: targetEnvironments,
  });

  const details = useAppSelector(selectDetailsSlice);
  const { errors: detailsErrors } = validateDetailsSlice(details);

  const output = useAppSelector(selectOutputSlice);
  const { errors: outputErrors } = validateOutputSlice(output);

  const cloud = useAppSelector(selectCloudSlice);
  const { errors: cloudErrors } = validateCloudSlice(cloud);

  const filesystem = useAppSelector(selectFilesystemSlice);
  const { errors: filesystemErrors } = validateFilesystemSlice(
    filesystem,
    blueprintMode,
    restrictions.filesystem.shouldHide,
  );

  const system = useAppSelector(selectSystem);
  const { errors: systemErrors } = validateSystemSlice(system);

  const usersSlice = useAppSelector(selectUsersSlice);
  const { errors: usersErrors } = validateUsersSlice(
    usersSlice,
    restrictions.users.shouldHide,
  );

  const sudoNopasswd = useAppSelector(selectSudoNopasswd);
  const { errors: installerErrors } = validateInstallerSlice(
    sudoNopasswd,
    usersSlice.users,
    usersSlice.groups,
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

  const baseSettingsInvalid =
    outputErrors.length > 0 ||
    detailsErrors.length > 0 ||
    verification.base.invalid ||
    registrationErrors.length > 0 ||
    contentErrors.length > 0 ||
    cloudErrors.length > 0;

  const advancedSettingsInvalid =
    filesystemErrors.length > 0 ||
    verification.advanced.invalid ||
    systemErrors.length > 0 ||
    usersErrors.length > 0 ||
    installerErrors.length > 0;

  if (!baseSettingsInvalid && !advancedSettingsInvalid) {
    return {
      isValid: true,
      firstErrorStepId: null,
    };
  }

  return {
    isValid: false,
    firstErrorStepId: baseSettingsInvalid
      ? WIZARD_STEP_IDS.BASE_SETTINGS
      : WIZARD_STEP_IDS.ADVANCED_SETTINGS,
  };
}

export function useIsBlueprintValid(): boolean {
  return useBlueprintValidation().isValid;
}
