import React from 'react';

import { useWizardVerification } from '@/Components/CreateImageWizard/verification';
import { useSecuritySummary } from '@/store/api/backend';
import { useCustomizationRestrictions } from '@/store/api/distributions';
import { useAppSelector } from '@/store/hooks';
import {
  selectImageTypes,
  selectWizardState,
  validateWizard,
} from '@/store/slices';

import {
  AdvancedSettingsOverview,
  ContentOverview,
  ImageOverview,
  NoUsersAlert,
  ReadyToBuildAlert,
  Registration,
  RepeatableBuild,
  Security,
} from './components';

const FormHeader = () => {
  const targetEnvironments = useAppSelector(selectImageTypes);
  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: targetEnvironments,
  });
  const wizard = useAppSelector(selectWizardState);
  const { base, advanced } = validateWizard(wizard, restrictions);
  const verification = useWizardVerification();
  const baseInvalid = base.invalid || verification.base.invalid;
  const advancedInvalid = advanced.invalid || verification.advanced.invalid;

  if (baseInvalid || advancedInvalid) return null;
  return <ReadyToBuildAlert />;
};

const ReviewStep = () => {
  const environments = useAppSelector(selectImageTypes);
  const security = useSecuritySummary();

  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: environments,
  });

  return (
    <>
      <FormHeader />
      <NoUsersAlert />
      <ImageOverview />
      <Registration restrictions={restrictions} />
      <RepeatableBuild restrictions={restrictions} />
      <Security restrictions={restrictions} security={security} />
      <ContentOverview
        restrictions={restrictions}
        oscapPackages={security.packages}
      />
      {Object.values(restrictions).some((r) => !r.shouldHide) && (
        <AdvancedSettingsOverview
          restrictions={restrictions}
          oscapKernelArgs={security.kernel.append}
          oscapServices={security.services}
        />
      )}
    </>
  );
};

export default ReviewStep;
