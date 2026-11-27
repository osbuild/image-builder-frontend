import React, { useEffect, useId, useState } from 'react';

import {
  FileUpload,
  FileUploadHelperText,
  type FileUploadProps,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';

import { useAppDispatch } from '@/store/hooks';
import {
  addPendingInput,
  removePendingInput,
  type ValidationIssue,
  type ValidationResult,
} from '@/store/slices/wizard';

type DropzoneProps = NonNullable<FileUploadProps['dropzoneProps']>;

const resolveErrors = (
  validationIssues: ValidationIssue[] | undefined,
  value: string,
  showErrors: boolean,
  emptyValueMessage: string | undefined,
  committedErrors: ValidationIssue[],
): ValidationIssue[] => {
  if (validationIssues !== undefined) return validationIssues;
  if (value) return committedErrors;
  if (!showErrors) return [];
  if (emptyValueMessage) return [{ message: emptyValueMessage }];
  return committedErrors;
};

type ValidatedFileUploadProps<T> = Omit<
  FileUploadProps,
  | 'children'
  | 'dropzoneProps'
  | 'onClearClick'
  | 'onDataChange'
  | 'onTextAreaBlur'
  | 'onTextChange'
  | 'type'
  | 'validated'
  | 'value'
> & {
  value: string;
  validator: (value: string) => ValidationResult<T>;
  onCommit: (data: T | undefined) => void;
  onClear?: () => void;
  helperText?: React.ReactNode;
  successMessage?: React.ReactNode;
  rejectedFileMessage: string;
  emptyValueMessage?: string;
  showErrors?: boolean;
  dropzoneProps?: Omit<DropzoneProps, 'onDropRejected'>;
};

export const ValidatedFileUpload = <T,>({
  value,
  validator,
  onCommit,
  onClear,
  helperText,
  successMessage,
  rejectedFileMessage,
  emptyValueMessage,
  showErrors = false,
  dropzoneProps,
  ...props
}: ValidatedFileUploadProps<T>) => {
  const helperTextId = useId();
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState(value);
  const [validationIssues, setValidationIssues] = useState<
    ValidationIssue[] | undefined
  >();
  const [isFileRejected, setIsFileRejected] = useState(false);

  useEffect(() => {
    // Keep the editor in sync when committed content changes outside this field.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(value);
    setValidationIssues(undefined);
    if (value) {
      setIsFileRejected(false);
    }
  }, [value]);

  useEffect(() => {
    return () => {
      dispatch(removePendingInput(helperTextId));
    };
  }, [dispatch, helperTextId]);

  const committedValidation = validator(value);
  const errors = resolveErrors(
    validationIssues,
    value,
    showErrors,
    emptyValueMessage,
    committedValidation.errors,
  );
  const displayedErrors = isFileRejected
    ? [{ message: rejectedFileMessage }]
    : errors;
  const validated =
    displayedErrors.length > 0 ? 'error' : value ? 'success' : 'default';
  const message =
    displayedErrors.length > 0 ? (
      displayedErrors.map((issue, index) => (
        <HelperTextItem
          key={`${issue.value ?? ''}-${issue.message}-${index}`}
          variant='error'
        >
          {issue.message}
        </HelperTextItem>
      ))
    ) : value && successMessage ? (
      <HelperTextItem variant='success'>{successMessage}</HelperTextItem>
    ) : helperText ? (
      <HelperTextItem>{helperText}</HelperTextItem>
    ) : null;

  const validateDraft = (text: string) => {
    const result = validator(text);
    setValidationIssues(result.errors);

    if (result.errors.length > 0) {
      return;
    }

    onCommit(result.data);
    dispatch(removePendingInput(helperTextId));
  };

  const handleFileRejected: DropzoneProps['onDropRejected'] = () => {
    setDraft('');
    setValidationIssues(undefined);
    setIsFileRejected(true);
    onClear?.();
    dispatch(removePendingInput(helperTextId));
  };

  const handleClear = () => {
    setDraft('');
    setValidationIssues(undefined);
    setIsFileRejected(false);
    onClear?.();
    dispatch(removePendingInput(helperTextId));
  };

  return (
    <FileUpload
      {...props}
      type='text'
      value={draft}
      validated={validated}
      browseButtonAriaDescribedby={helperTextId}
      onDataChange={(_, text) => {
        setDraft(text);
        setValidationIssues([]);
        setIsFileRejected(false);
        dispatch(addPendingInput(helperTextId));
        validateDraft(text);
      }}
      onTextChange={(_, text) => {
        setDraft(text);
        setIsFileRejected(false);
        dispatch(addPendingInput(helperTextId));
      }}
      onTextAreaBlur={() => validateDraft(draft)}
      onClearClick={handleClear}
      dropzoneProps={{
        ...dropzoneProps,
        onDropRejected: handleFileRejected,
      }}
    >
      <FileUploadHelperText>
        <HelperText id={helperTextId}>{message}</HelperText>
      </FileUploadHelperText>
    </FileUpload>
  );
};
