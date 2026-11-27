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
  changeAapHostConfigKey,
  selectAapHostConfigKey,
} from '@/store/slices/wizard';

type HostConfigKeyFieldProps = {
  stepValidation: StepValidation;
};

const HostConfigKeyField = ({ stepValidation }: HostConfigKeyFieldProps) => {
  const dispatch = useAppDispatch();
  const hostConfigKey = useAppSelector(selectAapHostConfigKey);

  const handleChange = (value: string) => {
    dispatch(changeAapHostConfigKey(value.trim()));
  };

  return (
    <FormGroup label='Host Config Key' isRequired className='pf-v6-u-w-50'>
      <ValidatedInputAndTextArea
        value={hostConfigKey || ''}
        onChange={(_event, value) => handleChange(value)}
        ariaLabel='host config key'
        isRequired
        stepValidation={stepValidation}
        fieldName='hostConfigKey'
      />
      <FormHelperText>
        <HelperText>
          <HelperTextItem>
            To obtain a host config key from the Ansible Controller, follow the{' '}
            <ExternalLinkButton url={AAP_DOCS_URL} analyticsStepId='wizard-aap'>
              documentation
            </ExternalLinkButton>
          </HelperTextItem>
        </HelperText>
      </FormHelperText>
    </FormGroup>
  );
};

export default HostConfigKeyField;
