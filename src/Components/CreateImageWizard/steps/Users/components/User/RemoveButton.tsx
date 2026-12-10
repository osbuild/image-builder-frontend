import React, { useState } from 'react';

import { Button, Flex } from '@patternfly/react-core';
import { OutlinedTrashAltIcon } from '@patternfly/react-icons';

import { useAppDispatch } from '@/store/hooks';
import { removeUser, User } from '@/store/slices';

export const RemoveButton = ({
  index,
  user,
}: {
  index: number;
  user: User;
}) => {
  const dispatch = useAppDispatch();
  const [pendingUser, setPendingUser] = useState<User>();

  const handleClick = () => {
    if (pendingUser !== user) {
      setPendingUser(user);
      return;
    }

    dispatch(removeUser(index));
    setPendingUser(undefined);
  };

  if (pendingUser === user) {
    return (
      <Flex component='span'>
        <Button
          variant='danger'
          onClick={handleClick}
          aria-label='Remove user confirmation'
          isDanger
        >
          Confirm removal
        </Button>
        <Button variant='link' onClick={() => setPendingUser(undefined)}>
          Cancel
        </Button>
      </Flex>
    );
  }

  return (
    <Button
      variant='secondary'
      icon={<OutlinedTrashAltIcon />}
      onClick={handleClick}
      aria-label='Remove user'
      isDanger
    >
      Remove user
    </Button>
  );
};
