import React from 'react';

import {
  Content,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';

import ExternalLinkButton from '@/Components/CreateImageWizard/utilities/ExternalLinkButton';
import { ValidatedFileUpload } from '@/Components/ValidatedInputs';
import { REGISTRATION_DOCS_URL } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeSatelliteCaCertificate,
  MAX_CERTIFICATE_BYTES,
  selectForceShowErrors,
  selectSatelliteCaCertificates,
  validateSatelliteCert,
  validateSatelliteCerts,
} from '@/store/slices/wizard';

import SatelliteRegistrationCommand from './SatelliteRegistrationCommand';

const SatelliteRegistration = () => {
  const dispatch = useAppDispatch();
  const caCertificates = useAppSelector(selectSatelliteCaCertificates);
  const forceShowErrors = useAppSelector(selectForceShowErrors);
  const isCertificateValid =
    Boolean(caCertificates?.length) &&
    validateSatelliteCerts(caCertificates ?? []).errors.length === 0;

  const handleClear = () => {
    dispatch(changeSatelliteCaCertificate([]));
  };

  const handleCommit = (certificates: string[] | undefined) => {
    if (!certificates) return;
    dispatch(changeSatelliteCaCertificate(certificates));
  };

  return (
    <Content>
      <Content className='pf-v6-u-pb-md'>
        <SatelliteRegistrationCommand />
      </Content>
      <Content className='pf-v6-u-pb-md'>
        <FormGroup label='Certificate authority (CA) for Satellite'>
          <ValidatedFileUpload
            id='satellite-ca'
            value={(caCertificates ?? []).join('\n')}
            filename={caCertificates?.length ? 'CA detected' : ''}
            filenamePlaceholder='Drag and drop a file or upload'
            validator={validateSatelliteCert}
            onCommit={handleCommit}
            onClear={handleClear}
            helperText='Upload a certificate file'
            successMessage='CA certificate loaded'
            rejectedFileMessage='Must be a .PEM/.CER/.CRT file no larger than 512 KB'
            emptyValueMessage='Valid certificate must be present if you are registering Satellite'
            showErrors={forceShowErrors}
            dropzoneProps={{
              accept: {
                'application/x-pem-file': ['.pem'],
                'application/x-x509-ca-cert': ['.cer', '.crt'],
              },
              maxSize: MAX_CERTIFICATE_BYTES,
            }}
            browseButtonText='Upload'
            allowEditingUploadedText={true}
          />
          <FormHelperText>
            <HelperText>
              {!isCertificateValid && (
                <HelperTextItem>
                  To find the certificate follow this{' '}
                  <ExternalLinkButton
                    url={REGISTRATION_DOCS_URL}
                    analyticsStepId='step-register'
                  >
                    documentation
                  </ExternalLinkButton>
                </HelperTextItem>
              )}
            </HelperText>
          </FormHelperText>
        </FormGroup>
      </Content>
    </Content>
  );
};

export default SatelliteRegistration;
