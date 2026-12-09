import React, { useEffect, useId, useState } from 'react';

import {
  Button,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupMainProps,
  TextInputGroupUtilities,
} from '@patternfly/react-core';
import { TimesIcon } from '@patternfly/react-icons';

import { useAppDispatch } from '@/store/hooks';
import {
  addPendingInput,
  removePendingInput,
  type ValidationResult,
} from '@/store/slices/wizard';

import { ValidatedInputHelperText } from './ValidatedInputHelperText';

type ValidatedTextInputProps<T> = Omit<
  TextInputGroupMainProps,
  'value' | 'type' | 'ref' | 'onBlur'
> & {
  value: string;
  ariaLabel: string;
  validator: (value: string) => ValidationResult<T>;
  onCommit?: (data: T | undefined) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  // Keep stable while mounted; visibility state initializes from this value.
  kind?: 'text' | 'password';
  helperText?: React.ReactNode;
  showErrors?: boolean;
  handleClear?: () => void;
  clearButtonAriaLabel?: string;
  isDisabled?: boolean;
};

export const ValidatedTextInput = <T,>({
  value,
  ariaLabel,
  kind = 'text',
  validator,
  onCommit,
  helperText,
  showErrors = false,
  handleClear,
  clearButtonAriaLabel = 'Clear input',
  isDisabled = false,
  onBlur,
  onChange,
  onFocus,
  inputProps,
  ...props
}: ValidatedTextInputProps<T>) => {
  const helperTextId = useId();
  const dispatch = useAppDispatch();
  const [isPristine, setIsPristine] = useState(value === '');

  useEffect(() => {
    return () => {
      dispatch(removePendingInput(helperTextId));
    };
  }, [dispatch, helperTextId]);
  const [hideText, setHideText] = useState(kind === 'password');
  const { errors, warnings = [] } = validator(value);

  const showValidationErrors = !isPristine || showErrors;
  const displayedErrors = showValidationErrors ? errors : [];

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    setIsPristine(false);
    if (!onCommit) {
      onBlur?.(event);
      dispatch(removePendingInput(helperTextId));
      return;
    }

    const result = validator(value);
    // NOTE: A duplicate is a conflict between committed values, not a bad value.
    // Commit it so slice validation can report it and either row can resolve it.
    const blocking = result.errors.filter(
      (issue) => issue.kind !== 'duplicate',
    );
    if (blocking.length === 0) {
      onCommit(result.data);
      dispatch(removePendingInput(helperTextId));
    }
  };

  let validated: 'default' | 'warning' | 'error' = 'default';
  let validationIssues = warnings;

  if (warnings.length > 0) {
    validated = 'warning';
  }

  if (displayedErrors.length > 0) {
    validated = 'error';
    validationIssues = displayedErrors;
  }

  return (
    <>
      <TextInputGroup validated={validated} isDisabled={isDisabled}>
        <TextInputGroupMain
          {...props}
          value={value}
          aria-label={ariaLabel}
          type={kind === 'password' && hideText ? 'password' : 'text'}
          onFocus={(event) => {
            setHideText(false);
            onFocus?.(event);
          }}
          onChange={(event, nextValue) => {
            if (nextValue !== value) {
              dispatch(addPendingInput(helperTextId));
            }
            onChange?.(event, nextValue);
          }}
          onBlur={(event) => {
            setHideText(kind === 'password');
            handleBlur(event);
          }}
          inputProps={{
            ...inputProps,
            'aria-describedby': helperTextId,
            'aria-invalid': displayedErrors.length > 0 || undefined,
          }}
        />
        {value && handleClear && (
          <TextInputGroupUtilities>
            <Button
              variant='plain'
              onClick={() => {
                handleClear();
                dispatch(removePendingInput(helperTextId));
              }}
              aria-label={clearButtonAriaLabel}
              icon={<TimesIcon />}
              tabIndex={-1}
            />
          </TextInputGroupUtilities>
        )}
      </TextInputGroup>
      <ValidatedInputHelperText
        id={helperTextId}
        errors={validationIssues}
        helperText={helperText}
        variant={validated}
      />
    </>
  );
};
