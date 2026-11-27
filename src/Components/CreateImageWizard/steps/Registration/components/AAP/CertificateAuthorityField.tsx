import React, { useState } from 'react';

import {
  type DropEvent,
  FileUpload,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';

import ExternalLinkButton from '@/Components/CreateImageWizard/utilities/ExternalLinkButton';
import type { StepValidation } from '@/Components/CreateImageWizard/utilities/useValidation';
import { validateMultipleCertificates } from '@/Components/CreateImageWizard/validators';
import { AAP_DOCS_URL } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeAapTlsCertificateAuthority,
  selectAapTlsCertificateAuthority,
} from '@/store/slices/wizard';

type CertificateAuthorityFieldProps = {
  stepValidation: StepValidation;
};

const CertificateAuthorityField = ({
  stepValidation,
}: CertificateAuthorityFieldProps) => {
  const dispatch = useAppDispatch();
  const tlsCertificateAuthority = useAppSelector(
    selectAapTlsCertificateAuthority,
  );
  const [isRejected, setIsRejected] = useState(false);

  let validated: 'default' | 'error' | 'success' = 'default';
  if (stepValidation.errors.certificate) {
    validated = 'error';
  } else if (
    tlsCertificateAuthority &&
    validateMultipleCertificates(tlsCertificateAuthority).validCertificates
      .length > 0
  ) {
    validated = 'success';
  }

  const handleClear = () => {
    dispatch(changeAapTlsCertificateAuthority(''));
  };

  const handleTextChange = (
    _event: React.ChangeEvent<HTMLTextAreaElement>,
    value: string,
  ) => {
    dispatch(changeAapTlsCertificateAuthority(value));
    setIsRejected(false);
  };

  const handleDataChange = (_: DropEvent, value: string) => {
    dispatch(changeAapTlsCertificateAuthority(value));
    setIsRejected(false);
  };

  const handleFileRejected = () => {
    dispatch(changeAapTlsCertificateAuthority(''));
    setIsRejected(true);
  };

  return (
    <FormGroup label='Certificate authority (CA) for Ansible Controller'>
      <FileUpload
        id='aap-certificate-upload'
        type='text'
        value={tlsCertificateAuthority || ''}
        filename={tlsCertificateAuthority ? 'CA detected' : ''}
        onDataChange={handleDataChange}
        onTextChange={handleTextChange}
        onClearClick={handleClear}
        dropzoneProps={{
          accept: {
            'application/x-pem-file': ['.pem'],
            'application/x-x509-ca-cert': ['.cer', '.crt'],
            'application/pkix-cert': ['.der'],
          },
          maxSize: 512000,
          onDropRejected: handleFileRejected,
        }}
        validated={isRejected ? 'error' : validated}
        browseButtonText='Upload'
        allowEditingUploadedText={true}
      />
      <FormHelperText>
        <HelperText>
          <HelperTextItem
            variant={
              isRejected || validated === 'error'
                ? 'error'
                : validated === 'success'
                  ? 'success'
                  : 'default'
            }
          >
            {isRejected
              ? 'Must be a .PEM/.CER/.CRT file'
              : validated === 'error'
                ? stepValidation.errors.certificate
                : validated === 'success'
                  ? 'Certificate was uploaded'
                  : 'Drag and drop a valid certificate file or upload one'}
          </HelperTextItem>
        </HelperText>
      </FormHelperText>
      <FormHelperText>
        <HelperText>
          <HelperTextItem>
            To upload the certificate file, follow the{' '}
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
