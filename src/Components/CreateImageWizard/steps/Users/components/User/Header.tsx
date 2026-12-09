import React from 'react';

import { Flex, Icon, Label } from '@patternfly/react-core';
import {
  RhUiErrorFillIcon,
  RhUiWarningFillIcon,
} from '@patternfly/react-icons';

import { useAppSelector } from '@/store/hooks';
import { isEmptyUser, selectForceShowErrors } from '@/store/slices';

import { type UserProps } from './types';

export const UserHeader = ({ user, issues }: Omit<UserProps, 'onRemove'>) => {
  const showErrors = useAppSelector(selectForceShowErrors);

  return (
    <Flex
      component='span'
      justifyContent={{ default: 'justifyContentSpaceBetween' }}
      alignItems={{ default: 'alignItemsCenter' }}
      gap={{ default: 'gapSm' }}
    >
      <Flex
        component='span'
        alignItems={{ default: 'alignItemsCenter' }}
        gap={{ default: 'gapXs' }}
      >
        <>{user.name || 'New user'}&nbsp;</>
        {
          // we need to short circuit here if the user is empty
          // and we haven't tried to click the next button yet
          (showErrors || !isEmptyUser(user)) && issues.errors.length > 0 && (
            <Icon status='danger'>
              <RhUiErrorFillIcon />
            </Icon>
          )
        }
        {issues.warnings.length > 0 && (
          <Icon status='warning'>
            <RhUiWarningFillIcon />
          </Icon>
        )}
      </Flex>
      <Flex component='span' gap={{ default: 'gapXs' }}>
        {user.groups.includes('wheel') && <Label color='blue'>Admin</Label>}
        {user.groups.length === 1 && <Label color='grey'>1 Group</Label>}
        {user.groups.length > 1 && (
          <Label color='grey'>{user.groups.length} Groups</Label>
        )}
        {user.password && <Label color='grey'>Password</Label>}
        {user.ssh_key && <Label color='grey'>SSH</Label>}
        {user.uid && <Label color='grey'>UID</Label>}
      </Flex>
    </Flex>
  );
};
