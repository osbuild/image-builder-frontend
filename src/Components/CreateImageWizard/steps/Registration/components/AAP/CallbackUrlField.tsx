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
  changeAapCallbackUrl,
  selectAapCallbackUrl,
  selectForceShowErrors,
  validateAapCallbackUrl,
} from '@/store/slices/wizard';

const CallbackUrlField = () => {
  const dispatch = useAppDispatch();
  const callbackUrl = useAppSelector(selectAapCallbackUrl);
  const forceShowErrors = useAppSelector(selectForceShowErrors);
  const [draft, setDraft] = useState(callbackUrl ?? '');

  useEffect(() => {
    // Reset local drafts when the committed url changes externally.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(callbackUrl ?? '');
  }, [callbackUrl]);

  return (
    <FormGroup label='Ansible Callback URL' isRequired className='pf-v6-u-w-50'>
      <ValidatedTextInput
        value={draft}
        onChange={(_, value) => setDraft(value)}
        validator={validateAapCallbackUrl}
        showErrors={forceShowErrors}
        onCommit={(candidate) => {
          if (!candidate) return;

          dispatch(changeAapCallbackUrl(candidate));
        }}
        ariaLabel='ansible callback url'
        id='callbackUrl'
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
