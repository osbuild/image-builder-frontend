import React, { useMemo } from 'react';

import { Accordion, Button, Content } from '@patternfly/react-core';
import { AddCircleOIcon } from '@patternfly/react-icons';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  dropIssuePathFirstItem,
  isEmptyUser,
  selectForceShowErrors,
  selectUserGroups,
  selectUsers,
  upsertUser,
  validateUserList,
} from '@/store/slices';

import { emptyUser } from './constants';
import { UserItem } from './User';

export const Users = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const groups = useAppSelector(selectUserGroups);
  const showErrors = useAppSelector(selectForceShowErrors);
  const { errors, warnings } = validateUserList(users, groups);
  const hasErrors = errors.length > 0;

  const disableAdd = useMemo(() => {
    if (users.some(isEmptyUser)) return true;
    if (showErrors && hasErrors) return true;
    return false;
  }, [users, hasErrors, showErrors]);

  if (users.length === 0) {
    return (
      <Button
        variant='link'
        style={{
          justifySelf: 'start',
          marginBlockStart: 'calc(-1 * var(--pf-t--global--spacer--sm))',
        }}
        onClick={() => dispatch(upsertUser({ user: emptyUser }))}
        icon={<AddCircleOIcon />}
      >
        Add user
      </Button>
    );
  }

  return (
    <>
      <Accordion
        displaySize='lg'
        style={
          {
            '--pf-v6-c-accordion__toggle--BackgroundColor':
              'var(--pf-v6-c-accordion__item--m-expanded--BackgroundColor)',
          } as React.CSSProperties
        }
      >
        {users.map((user, index) => (
          <UserItem
            key={index}
            index={index}
            user={user}
            issues={{
              errors: errors
                .filter((e) => e.path?.[0] === index)
                .map(dropIssuePathFirstItem),
              warnings: (warnings ?? [])
                .filter((w) => w.path?.[0] === index)
                .map(dropIssuePathFirstItem),
            }}
          />
        ))}
      </Accordion>
      <Content>
        <Button
          variant='link'
          onClick={() => dispatch(upsertUser({ user: emptyUser }))}
          icon={<AddCircleOIcon />}
          isDisabled={disableAdd}
        >
          Add user
        </Button>
      </Content>
    </>
  );
};
