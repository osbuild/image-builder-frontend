import React, { useState } from 'react';

import {
  AccordionContent,
  AccordionItem,
  AccordionToggle,
} from '@patternfly/react-core';

import { UserForm } from './Form';
import { UserHeader } from './Header';
import { type UserProps } from './types';

export const UserItem = ({ user, index, issues, onRemove }: UserProps) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <AccordionItem isExpanded={expanded}>
      <AccordionToggle
        id={`user-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
      >
        <UserHeader index={index} user={user} issues={issues} />
      </AccordionToggle>
      <AccordionContent
        className='pf-v6-u-py-md pf-v6-u-px-lg'
        id={`user-expand-${index}`}
      >
        <UserForm
          index={index}
          user={user}
          onRemove={onRemove}
          issues={{
            warnings: issues.warnings,
            errors: issues.errors.filter(
              (e) => e.kind === 'duplicate' || e.kind === 'conflict',
            ),
          }}
        />
      </AccordionContent>
    </AccordionItem>
  );
};
