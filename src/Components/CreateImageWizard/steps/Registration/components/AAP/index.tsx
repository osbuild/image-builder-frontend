import React from 'react';

import { Stack } from '@patternfly/react-core';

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

  return (
    <Stack hasGutter className='pf-v6-u-pb-md'>
      <CallbackUrlField />
      <HostConfigKeyField />
      {shouldShowCaInput && <CertificateAuthorityField />}
      {isHttpsUrl && <TlsConfirmationField />}
    </Stack>
  );
};

export default AAPRegistration;
