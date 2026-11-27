import React from 'react';

import {
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';

import ExternalLinkButton from '@/Components/CreateImageWizard/utilities/ExternalLinkButton';
import { ValidatedFileUpload } from '@/Components/ValidatedInputs';
import { AAP_DOCS_URL } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeAapTlsCertificateAuthority,
  MAX_CERTIFICATE_BYTES,
  selectAapCallbackUrlProtocol,
  selectAapTlsCertificateAuthority,
  selectForceShowErrors,
  validateTlsCA,
} from '@/store/slices/wizard';

const CertificateAuthorityField = () => {
  const dispatch = useAppDispatch();
  const forceShowErrors = useAppSelector(selectForceShowErrors);
  const isHttps = useAppSelector(selectAapCallbackUrlProtocol);
  const tlsCertificateAuthority = useAppSelector(
    selectAapTlsCertificateAuthority,
  );

  const handleClear = () => {
    dispatch(changeAapTlsCertificateAuthority(undefined));
  };

  const handleCommit = (certificate: string | undefined) => {
    if (!certificate) return;
    dispatch(changeAapTlsCertificateAuthority(certificate));
  };

  return (
    <FormGroup label='Certificate authority (CA) for Ansible Controller'>
      <ValidatedFileUpload
        id='aap-certificate-upload'
        value={tlsCertificateAuthority || ''}
        filename={tlsCertificateAuthority ? 'CA detected' : ''}
        filenamePlaceholder='Drag and drop a file or upload one'
        validator={validateTlsCA}
        onCommit={handleCommit}
        onClear={handleClear}
        helperText='Drag and drop a valid certificate file or upload one'
        successMessage='Certificate was uploaded'
        rejectedFileMessage='Must be a .PEM/.CER/.CRT file no larger than 512 KB'
        emptyValueMessage={
          isHttps
            ? 'HTTPS URL requires either a custom TLS certificate or confirmation that no custom certificate is needed.'
            : 'HTTP URL requires a custom TLS certificate.'
        }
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
          <HelperTextItem>
            To upload the certificate file, follow this{' '}
            <ExternalLinkButton url={AAP_DOCS_URL} analyticsStepId='wizard-aap'>
              documentation
            </ExternalLinkButton>
          </HelperTextItem>
        </HelperText>
      </FormHelperText>
    </FormGroup>
  );
};

export default CertificateAuthorityField;
