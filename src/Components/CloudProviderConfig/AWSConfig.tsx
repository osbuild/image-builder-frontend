import React, { useEffect, useState } from 'react';

import {
  Button,
  Content,
  ContentVariants,
  Form,
  FormGroup,
  Popover,
  Switch,
  TextInput,
} from '@patternfly/react-core';
import { HelpIcon } from '@patternfly/react-icons';

import { ValidatedTextInput } from '@/Components/ValidatedInputs';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeAWSBucketName,
  changeAWSCredsPath,
  changeAWSProfile,
  changeAWSRegion,
  selectAWSBucketName,
  selectAWSCredsPath,
  selectAWSProfile,
  selectAWSRegion,
  validateAwsBucket,
  validateAwsCredentials,
  validateAwsProfile,
  validateAwsRegion,
} from '@/store/slices/cloudConfig';

type FormGroupProps<T> = {
  value: T | undefined;
  onChange: (value: T) => void;
  isDisabled?: boolean;
};

type ToggleGroupProps = Omit<FormGroupProps<boolean>, 'isDisabled'>;

const AWSConfigToggle = ({ value, onChange }: ToggleGroupProps) => {
  const handleChange = (
    _event: React.FormEvent<HTMLInputElement>,
    checked: boolean,
  ) => {
    onChange(checked);
  };

  return (
    <FormGroup label='Configure AWS uploads'>
      <Switch
        id='aws-config-switch'
        ouiaId='aws-config-switch'
        aria-label='aws-config-switch'
        // empty label so there is no icon
        label=''
        isChecked={value}
        onChange={handleChange}
      />
    </FormGroup>
  );
};

const DisabledInputGroup = ({
  value,
  label,
  ariaLabel,
}: {
  value: string | undefined;
  label: React.ReactNode;
  ariaLabel: string;
}) => {
  return (
    <FormGroup label={label}>
      <TextInput aria-label={ariaLabel} value={value || ''} isDisabled />
    </FormGroup>
  );
};

const AWSBucket = ({ value, onChange, isDisabled }: FormGroupProps<string>) => {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState(value ?? '');
  const label = 'AWS bucket';

  useEffect(() => {
    // Syncs API response to local and redux state
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(value ?? '');
  }, [value]);

  if (isDisabled) {
    return (
      <DisabledInputGroup label={label} value={value} ariaLabel='aws-bucket' />
    );
  }

  return (
    <FormGroup label={label} isRequired>
      <ValidatedTextInput
        placeholder='AWS bucket'
        ariaLabel='aws-bucket'
        value={draft}
        validator={validateAwsBucket}
        onChange={(_, value) => setDraft(value)}
        onBlur={(event) => onChange(event.target.value)}
        handleClear={() => {
          setDraft('');
          dispatch(changeAWSBucketName(''));
        }}
      />
    </FormGroup>
  );
};

const ProfilePopover = () => {
  return (
    <Popover
      minWidth='35rem'
      headerContent={'What is the AWS profile?'}
      bodyContent={
        <Content component={ContentVariants.p}>
          This is the name of the profile in your AWS credentials file which
          contains your AWS access key ID and secret access key. The file is
          typically located at the .aws directory (e.g.
          /home/USERNAME/.aws/credentials).
        </Content>
      }
    >
      <Button
        icon={<HelpIcon />}
        variant='plain'
        size='sm'
        aria-label='Profile info'
      />
    </Popover>
  );
};

const AWSProfile = ({
  value,
  onChange,
  isDisabled,
}: FormGroupProps<string>) => {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState(value ?? '');

  useEffect(() => {
    // Syncs API response to local and redux state
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(value ?? '');
  }, [value]);

  const label = (
    <>
      AWS profile <ProfilePopover />
    </>
  );

  if (isDisabled) {
    return (
      <DisabledInputGroup value={value} label={label} ariaLabel='aws-profile' />
    );
  }

  return (
    <FormGroup label={label} isRequired>
      <ValidatedTextInput
        placeholder='AWS profile in credentials file'
        ariaLabel='aws-profile'
        value={draft}
        validator={validateAwsProfile}
        onChange={(_, value) => setDraft(value)}
        onBlur={(event) => onChange(event.target.value)}
        handleClear={() => {
          setDraft('');
          dispatch(changeAWSProfile(''));
        }}
      />
    </FormGroup>
  );
};

const AWSRegion = ({ value, onChange, isDisabled }: FormGroupProps<string>) => {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState(value ?? '');

  useEffect(() => {
    // Syncs API response to local and redux state
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(value ?? '');
  }, [value]);

  const label = <>AWS region</>;

  if (isDisabled) {
    return (
      <DisabledInputGroup value={value} label={label} ariaLabel='aws-region' />
    );
  }

  return (
    <FormGroup label={label} isRequired>
      <ValidatedTextInput
        placeholder='AWS region'
        ariaLabel='aws-region'
        value={draft}
        validator={validateAwsRegion}
        onChange={(_, value) => setDraft(value)}
        onBlur={(event) => onChange(event.target.value)}
        handleClear={() => {
          setDraft('');
          dispatch(changeAWSRegion(''));
        }}
      />
    </FormGroup>
  );
};

const CredsPathPopover = () => {
  return (
    <Popover
      minWidth='35rem'
      headerContent={'What is the AWS credentials path?'}
      bodyContent={
        <Content component={ContentVariants.p}>
          This is the path to your AWS credentials file which contains your AWS
          access key ID and secret access key. The file is typically located at
          the .aws directory (e.g. /home/USERNAME/.aws/credentials).
        </Content>
      }
    >
      <Button
        icon={<HelpIcon />}
        variant='plain'
        size='sm'
        aria-label='Credentials path info'
      />
    </Popover>
  );
};

const AWSCredsPath = ({
  value,
  onChange,
  isDisabled,
}: FormGroupProps<string>) => {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState(value ?? '');

  useEffect(() => {
    // Syncs API response to local and redux state
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(value ?? '');
  }, [value]);

  const label = (
    <>
      AWS credentials filepath <CredsPathPopover />
    </>
  );

  if (isDisabled) {
    return (
      <DisabledInputGroup
        value={value}
        label={label}
        ariaLabel='aws-creds-path'
      />
    );
  }

  return (
    <FormGroup label={label} isRequired>
      <ValidatedTextInput
        placeholder='Path to AWS credentials'
        ariaLabel='aws-creds-path'
        value={draft}
        validator={validateAwsCredentials}
        onChange={(_, value) => setDraft(value)}
        onBlur={(event) => onChange(event.target.value)}
        handleClear={() => {
          setDraft('');
          dispatch(changeAWSCredsPath(''));
        }}
      />
    </FormGroup>
  );
};

type AWSConfigProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
};

export const AWSConfig = ({ enabled, onToggle }: AWSConfigProps) => {
  const dispatch = useAppDispatch();
  const bucket = useAppSelector(selectAWSBucketName);
  const credentials = useAppSelector(selectAWSCredsPath);
  const profile = useAppSelector(selectAWSProfile);
  const region = useAppSelector(selectAWSRegion);

  return (
    <Form>
      <AWSConfigToggle value={enabled} onChange={onToggle} />
      <AWSCredsPath
        value={credentials}
        onChange={(v) => dispatch(changeAWSCredsPath(v))}
        isDisabled={!enabled}
      />
      <AWSProfile
        value={profile}
        onChange={(v) => dispatch(changeAWSProfile(v))}
        isDisabled={!enabled}
      />
      <AWSBucket
        value={bucket}
        onChange={(v) => dispatch(changeAWSBucketName(v))}
        isDisabled={!enabled}
      />
      <AWSRegion
        value={region}
        onChange={(v) => dispatch(changeAWSRegion(v))}
        isDisabled={!enabled}
      />
    </Form>
  );
};
