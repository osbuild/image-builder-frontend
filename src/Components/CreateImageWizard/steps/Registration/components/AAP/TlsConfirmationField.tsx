import React from 'react';

import { Checkbox, FormGroup } from '@patternfly/react-core';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeAapTlsConfirmation,
  selectAapTlsConfirmation,
} from '@/store/slices/wizard';

const TlsConfirmationField = () => {
  const dispatch = useAppDispatch();
  const tlsConfirmation = useAppSelector(selectAapTlsConfirmation);

  const handleChange = (checked: boolean) => {
    dispatch(changeAapTlsConfirmation(checked));
  };

  return (
    <FormGroup>
      <Checkbox
        id='tls-confirmation-checkbox'
        label='Insecure'
        isChecked={tlsConfirmation || false}
        onChange={(_event, checked) => handleChange(checked)}
      />
    </FormGroup>
  );
};

export default TlsConfirmationField;
