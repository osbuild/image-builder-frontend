import React from 'react';

import { Stack } from '@patternfly/react-core';

import { useAAPValidation } from '@/Components/CreateImageWizard/utilities/useValidation';
import { useAppSelector } from '@/store/hooks';
import {
  selectAapCallbackUrlProtocol,
  selectAapCARequired,
} from '@/store/slices/wizard';

import CallbackUrlField from './CallbackUrlField';
import CertificateAuthorityField from './CertificateAuthorityField';
import HostConfigKeyField from './HostConfigKeyField';
import TlsConfirmationField from './TlsConfirmationField';

const AAPRegistration = () => {
  const isHttpsUrl = useAppSelector(selectAapCallbackUrlProtocol);
  const shouldShowCaInput = useAppSelector(selectAapCARequired);
  const stepValidation = useAAPValidation();

  return (
    <Stack hasGutter className='pf-v6-u-pb-md'>
      <CallbackUrlField stepValidation={stepValidation} />
      <HostConfigKeyField stepValidation={stepValidation} />
      {shouldShowCaInput && (
        <CertificateAuthorityField stepValidation={stepValidation} />
      )}
      {isHttpsUrl && <TlsConfirmationField />}
    </Stack>
  );
};

export default AAPRegistration;
