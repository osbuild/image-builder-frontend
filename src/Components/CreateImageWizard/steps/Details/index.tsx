import React, { useEffect, useState } from 'react';

import { Content, FormGroup, Title } from '@patternfly/react-core';

import {
  useBlueprintNameVerification,
  useMergeErrors,
} from '@/Components/CreateImageWizard/verification';
import {
  ValidatedTextArea,
  ValidatedTextInput,
} from '@/Components/ValidatedInputs';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeBlueprintDescription,
  changeBlueprintName,
  selectBlueprintDescription,
  selectBlueprintName,
  setIsCustomName,
  validateBlueprintDescription,
  validateBlueprintName,
} from '@/store/slices/wizard';

const DetailsStep = () => {
  const dispatch = useAppDispatch();
  const blueprintName = useAppSelector(selectBlueprintName);
  const blueprintDescription = useAppSelector(selectBlueprintDescription);
  const [draft, setDraft] = useState(blueprintName);

  useEffect(() => {
    // Syncs redux state to the local input draft
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(blueprintName);
  }, [blueprintName]);

  const validation = validateBlueprintName(blueprintName);
  const verification = useBlueprintNameVerification();
  const { errors, message } = useMergeErrors(
    validation.errors,
    verification.errors,
  );

  return (
    <>
      <Content>
        <Title headingLevel='h2' size='lg'>
          Details
        </Title>
        <Content component='small'>
          Enter a name and description for your blueprint.
        </Content>
      </Content>
      <FormGroup isRequired label='Name' fieldId='blueprint-name'>
        <ValidatedTextInput
          ariaLabel='blueprint name'
          value={draft}
          validator={() => ({ ...validation, errors })}
          showErrors={Boolean(message)}
          onChange={(_, value) => setDraft(value)}
          onBlur={(event) => {
            const value = event.target.value.trim();
            setDraft(value);
            dispatch(changeBlueprintName(value));
            if (value !== blueprintName) {
              dispatch(setIsCustomName());
            }
          }}
          placeholder='Add blueprint name'
          id='blueprint-name'
          handleClear={() => {
            setDraft('');
            dispatch(changeBlueprintName(''));
          }}
        />
      </FormGroup>

      <FormGroup label='Description' fieldId='blueprint-description-name'>
        <ValidatedTextArea
          ariaLabel='blueprint description'
          value={blueprintDescription}
          validator={validateBlueprintDescription}
          onChange={(_, value) => dispatch(changeBlueprintDescription(value))}
          onCommit={(candidate) => {
            if (!candidate) return;
            dispatch(changeBlueprintDescription(candidate));
          }}
          placeholder='Add description'
          id='blueprint-description'
          onClear={() => dispatch(changeBlueprintDescription(''))}
        />
      </FormGroup>
    </>
  );
};

export default DetailsStep;
