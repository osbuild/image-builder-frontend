import React, { useEffect, useState } from 'react';

import {
  Button,
  Content,
  Flex,
  FormGroup,
  Grid,
  GridItem,
  Switch,
} from '@patternfly/react-core';
import { OutlinedTrashAltIcon } from '@patternfly/react-icons';

import {
  ValidatedListInput,
  ValidatedTextInput,
} from '@/Components/ValidatedInputs';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectForceShowErrors,
  upsertUser,
  User,
  validatePassword,
  validateSshKey,
  validateUserGroups,
  validateUsername,
  validateUserUid,
} from '@/store/slices';

import { type UserProps } from './types';

import { emptyUser } from '../constants';

type UserDraft = {
  name: string;
  uid: string;
  password: string;
  ssh_key: string;
  groups: string[];
  hasPassword: boolean;
};

const createDraft = (user?: User): UserDraft => ({
  name: user?.name ?? emptyUser.name,
  uid: user?.uid ?? emptyUser.uid,
  password: user?.password ?? emptyUser.password,
  ssh_key: user?.ssh_key ?? emptyUser.ssh_key,
  groups: user?.groups ?? emptyUser.groups,
  hasPassword: user?.hasPassword || emptyUser.hasPassword,
});

export const UserForm = ({ index, user, issues, onRemove }: UserProps) => {
  const dispatch = useAppDispatch();
  const showErrors = useAppSelector(selectForceShowErrors);
  const [draft, setDraft] = useState<UserDraft>(() => createDraft(user));

  useEffect(() => {
    // Reset local drafts when the committed user changes externally.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(createDraft(user));
  }, [user]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  const handleSwitchChange = (
    _event: React.FormEvent<HTMLInputElement>,
    isAdmin: boolean,
  ) => {
    if (isAdmin) {
      const groups = Array.from(new Set([...draft.groups, 'wheel']));
      setDraft({ ...draft, groups });
      dispatch(upsertUser({ index, user: { groups } }));
      return;
    }

    const groups = draft.groups.filter((group) => group !== 'wheel');
    setDraft({ ...draft, groups });
    dispatch(upsertUser({ index, user: { groups } }));
  };

  const handleBlur = (
    key: 'name' | 'uid' | 'password' | 'ssh_key',
    value: string,
  ) => {
    dispatch(
      upsertUser({
        index,
        user: {
          [key]: value,
        },
      }),
    );
  };

  return (
    <Grid hasGutter md={6}>
      <GridItem span={12}>
        <Flex
          component='span'
          justifyContent={{ default: 'justifyContentSpaceBetween' }}
          alignItems={{ default: 'alignItemsCenter' }}
          gap={{ default: 'gapSm' }}
        >
          <FormGroup>
            <Switch
              isChecked={draft.groups.includes('wheel')}
              onChange={handleSwitchChange}
              aria-label='Administrator'
              id={`${draft.name}-${index}`}
              name='user Administrator'
              hasCheckIcon
              label={
                <>
                  <Content component='p' className='pf-v6-u-mb-sm'>
                    Grant administrator access
                  </Content>
                  <Content component='small'>
                    Allows this user to manage users, permissions and
                    organization settings.
                  </Content>
                </>
              }
            />
          </FormGroup>
          <Button
            variant='secondary'
            icon={<OutlinedTrashAltIcon />}
            onClick={() => onRemove()}
            aria-label='Remove user'
            isDanger
          >
            Remove user
          </Button>
        </Flex>
      </GridItem>
      <GridItem span={6}>
        <FormGroup label='Username' isRequired>
          <ValidatedTextInput
            ariaLabel='blueprint user name'
            value={draft.name}
            placeholder='Set username'
            inputProps={{ onKeyDown: handleKeyDown }}
            onChange={(_, name) => setDraft({ ...draft, name })}
            validator={() => validateUsername(draft.name, issues.errors)}
            onBlur={(event) => handleBlur('name', event.target.value.trim())}
            showErrors={showErrors}
          />
        </FormGroup>
      </GridItem>
      <GridItem span={6}>
        <FormGroup label='User ID'>
          <ValidatedTextInput
            ariaLabel='blueprint user ID'
            value={draft.uid}
            placeholder='Set user ID'
            inputProps={{ onKeyDown: handleKeyDown }}
            onChange={(_, uid) => setDraft({ ...draft, uid })}
            validator={() => validateUserUid(draft.uid, issues.errors)}
            helperText='ID will be assigned automatically if left blank'
            onBlur={(event) => handleBlur('uid', event.target.value.trim())}
            showErrors={showErrors}
          />
        </FormGroup>
      </GridItem>
      <GridItem span={12}>
        <FormGroup label='Password'>
          <ValidatedTextInput
            value={draft.password}
            ariaLabel='blueprint user password'
            placeholder={draft.hasPassword ? '●'.repeat(8) : 'Set password'}
            inputProps={{ onKeyDown: handleKeyDown }}
            onChange={(_, password) => setDraft({ ...draft, password })}
            validator={() => validatePassword(draft.password)}
            onBlur={(event) => handleBlur('password', event.target.value)}
            showErrors={showErrors}
            kind='password'
          />
        </FormGroup>
      </GridItem>
      <GridItem span={12}>
        <FormGroup label='SSH Public Key'>
          <ValidatedTextInput
            ariaLabel='public SSH key'
            value={draft.ssh_key}
            placeholder='Paste SSH key here'
            inputProps={{ onKeyDown: handleKeyDown }}
            onChange={(_, ssh_key) => setDraft({ ...draft, ssh_key })}
            validator={() => validateSshKey(draft.ssh_key)}
            onBlur={(event) => handleBlur('ssh_key', event.target.value.trim())}
            showErrors={showErrors}
          />
        </FormGroup>
      </GridItem>
      <GridItem span={12}>
        <FormGroup label='Groups'>
          <ValidatedListInput
            ariaLabel='Add user group'
            placeholder='Add user group'
            items={draft.groups.map((value) => ({ required: false, value }))}
            validator={(groups) =>
              validateUserGroups(groups, issues.errors, issues.warnings)
            }
            onAdd={(value) => {
              const groups = [...draft.groups, value];
              setDraft({ ...draft, groups });
              dispatch(upsertUser({ index, user: { groups } }));
            }}
            onRemove={(value) => {
              const groups = draft.groups.filter((group) => group !== value);
              setDraft({ ...draft, groups });
              dispatch(upsertUser({ index, user: { groups } }));
            }}
            truncateLength={12}
            isCompact
            hideAddLabel
          />
        </FormGroup>
      </GridItem>
    </Grid>
  );
};
