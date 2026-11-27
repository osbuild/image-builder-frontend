import React from 'react';

import {
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';

import ExternalLinkButton from '@/Components/CreateImageWizard/utilities/ExternalLinkButton';
import type { StepValidation } from '@/Components/CreateImageWizard/utilities/useValidation';
import { ValidatedInputAndTextArea } from '@/Components/ValidatedInputs';
import { AAP_DOCS_URL } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeAapCallbackUrl,
  selectAapCallbackUrl,
} from '@/store/slices/wizard';

type CallbackUrlFieldProps = {
  stepValidation: StepValidation;
};

const CallbackUrlField = ({ stepValidation }: CallbackUrlFieldProps) => {
  const dispatch = useAppDispatch();
  const callbackUrl = useAppSelector(selectAapCallbackUrl);

  const handleChange = (value: string) => {
    dispatch(changeAapCallbackUrl(value.trim()));
  };

  return (
    <FormGroup label='Ansible Callback URL' isRequired className='pf-v6-u-w-50'>
      <ValidatedInputAndTextArea
        value={callbackUrl || ''}
        onChange={(_event, value) => handleChange(value)}
        ariaLabel='ansible callback url'
        isRequired
        stepValidation={stepValidation}
        fieldName='callbackUrl'
      />
      <FormHelperText>
        <HelperText>
          <HelperTextItem>
            To generate a callback URL from the Ansible Controller, follow the{' '}
            <ExternalLinkButton url={AAP_DOCS_URL} analyticsStepId='wizard-aap'>
              documentation
            </ExternalLinkButton>
          </HelperTextItem>
        </HelperText>
      </FormHelperText>
    </FormGroup>
  );
};

export default CallbackUrlField;
