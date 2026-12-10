import React from 'react';

import {
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Switch,
} from '@patternfly/react-core';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { changeUnattended, selectUnattended } from '@/store/slices/wizard';

const UnattendedSwitch = () => {
  const dispatch = useAppDispatch();
  const isUnattended = useAppSelector(selectUnattended);

  return (
    <FormGroup>
      <Switch
        id='unattended-install-switch'
        label='Enable unattended installation'
        isChecked={isUnattended}
        onChange={(_, checked) => dispatch(changeUnattended(checked))}
        hasCheckIcon
      />
      <FormHelperText>
        <HelperText>
          <HelperTextItem>
            Unattended installation completes automatically without user
            interaction, using preconfigured options.
          </HelperTextItem>
        </HelperText>
      </FormHelperText>
    </FormGroup>
  );
};

export default UnattendedSwitch;
