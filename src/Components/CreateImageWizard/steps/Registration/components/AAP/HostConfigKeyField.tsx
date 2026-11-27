import React, { useEffect, useState } from 'react';

import {
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';

import ExternalLinkButton from '@/Components/CreateImageWizard/utilities/ExternalLinkButton';
import { ValidatedTextInput } from '@/Components/ValidatedInputs';
import { AAP_DOCS_URL } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeAapHostConfigKey,
  selectAapHostConfigKey,
  selectForceShowErrors,
  validateAapHostConfigKey,
} from '@/store/slices/wizard';

const HostConfigKeyField = () => {
  const dispatch = useAppDispatch();
  const hostConfigKey = useAppSelector(selectAapHostConfigKey);
  const forceShowErrors = useAppSelector(selectForceShowErrors);
  const [draft, setDraft] = useState(hostConfigKey ?? '');

  useEffect(() => {
    // Reset local drafts when the committed config key changes externally.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(hostConfigKey ?? '');
  }, [hostConfigKey]);

  return (
    <FormGroup label='Host Config Key' isRequired className='pf-v6-u-w-50'>
      <ValidatedTextInput
        value={draft}
        onChange={(_, value) => setDraft(value)}
        validator={validateAapHostConfigKey}
        showErrors={forceShowErrors}
        onCommit={(candidate) => {
          if (!candidate) return;
          dispatch(changeAapHostConfigKey(candidate));
        }}
        ariaLabel='host config key'
        id='hostConfigKey'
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
