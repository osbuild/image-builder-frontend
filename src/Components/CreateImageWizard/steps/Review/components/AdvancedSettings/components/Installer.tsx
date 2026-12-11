import React from 'react';

import {
  LabelMapper,
  ReviewGroup,
  ReviewSection,
  StatusItem,
} from '@/Components/CreateImageWizard/steps/Review/components/shared';
import { useAppSelector } from '@/store/hooks';
import { selectSudoNopasswd, selectUnattended } from '@/store/slices';

export const Installer = () => {
  const unattended = useAppSelector(selectUnattended);
  const sudoNopasswd = useAppSelector(selectSudoNopasswd);

  return (
    <ReviewSection title='Installer'>
      <ReviewGroup
        heading='Unattended installation'
        description={
          <StatusItem variant={unattended ? 'success' : 'danger'}>
            {unattended ? 'Enabled' : 'Disabled'}
          </StatusItem>
        }
      />
      {sudoNopasswd.length > 0 && (
        <ReviewGroup
          heading='Passwordless sudo'
          description={
            <LabelMapper
              id='sudo-nopasswd-review'
              ariaLabel='Sudo nopasswd entries'
              items={sudoNopasswd}
            />
          }
        />
      )}
    </ReviewSection>
  );
};
