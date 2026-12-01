import React from 'react';

import {
  Button,
  DatePicker,
  Flex,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Radio,
} from '@patternfly/react-core';

import {
  isSnapshotDateValid,
  isSnapshotValid,
} from '@/Components/CreateImageWizard/validators';
import { TEMPLATES_URL } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  changeSnapshotDate,
  changeSnapshotMode,
  selectForceShowErrors,
  selectSnapshot,
  selectSnapshotDate,
} from '@/store/slices/wizard';
import { yyyyMMddFormat } from '@/Utilities/time';

import Templates from './Templates';

const Snapshot = () => {
  const dispatch = useAppDispatch();
  const snapshot = useAppSelector(selectSnapshot);
  const snapshotDate = useAppSelector(selectSnapshotDate);
  const forceShowErrors = useAppSelector(selectForceShowErrors);

  const showDateError =
    forceShowErrors &&
    snapshot.mode === 'snapshot' &&
    !isSnapshotValid(snapshot.date);

  return (
    <FormGroup>
      <Radio
        id='use latest snapshot radio'
        name='snapshot-type'
        label='Disable repeatable build'
        description='Use the newest repository content available.'
        isChecked={snapshot.mode === 'latest'}
        onChange={() => dispatch(changeSnapshotMode('latest'))}
        className='pf-v6-u-pb-sm'
      />
      <Radio
        id='use snapshot date radio'
        name='snapshot-type'
        label='Enable repeatable build'
        description='Use the repository content of a selected date.'
        isChecked={snapshot.mode === 'snapshot'}
        onChange={() => dispatch(changeSnapshotMode('snapshot'))}
        className='pf-v6-u-pb-sm'
        body={
          snapshot.mode === 'snapshot' && (
            <>
              <FormGroup label='Snapshot date' isRequired>
                <Flex
                  direction={{ default: 'row' }}
                  alignContent={{ default: 'alignContentCenter' }}
                >
                  <DatePicker
                    id='snapshot-date-picker'
                    name='pick-snapshot-date'
                    value={snapshotDate ? snapshotDate.split('T')[0] : ''}
                    inputProps={{
                      validated: showDateError ? 'error' : 'default',
                    }}
                    placeholder='YYYY-MM-DD'
                    validators={[
                      (date: Date) => {
                        if (!isSnapshotDateValid(date)) {
                          return 'Cannot set a date in the future';
                        }
                        return '';
                      },
                    ]}
                    onChange={(_, val) => dispatch(changeSnapshotDate(val))}
                  />
                  <Button
                    variant='primary'
                    onClick={async () => {
                      //Patternfly DatePicker seems to only clear error text if value is reset to '',
                      // if you have an invalid date (2000-01-010000) and try to reset it, it must be set to '' first
                      dispatch(changeSnapshotDate(yyyyMMddFormat(new Date())));
                    }}
                  >
                    Today&apos;s date
                  </Button>
                  <Button
                    variant='secondary'
                    onClick={async () => {
                      //Patternfly DatePicker seems to only clear error text if value is reset to '',
                      // if you have an invalid date (2000-01-010000) and try to reset it, it must be set to '' first
                      dispatch(changeSnapshotDate(''));
                    }}
                  >
                    Clear date
                  </Button>
                </Flex>
                {forceShowErrors && !snapshotDate && (
                  <FormHelperText>
                    <HelperText>
                      <HelperTextItem variant='error'>
                        Date cannot be blank
                      </HelperTextItem>
                    </HelperText>
                  </FormHelperText>
                )}
              </FormGroup>
              <FormHelperText>
                <HelperText>
                  <HelperTextItem>
                    Use packages from this date to ensure reproducible builds.
                  </HelperTextItem>
                </HelperText>
              </FormHelperText>
            </>
          )
        }
      />
      <Radio
        id='use content template radio'
        ouiaId='use-content-template-radio'
        name='snapshot-type'
        label='Use a content template'
        description={
          <>
            Select a content template and use the repository snapshots included
            in that template.{' '}
            <Button
              component='a'
              target='_blank'
              variant='link'
              isInline
              href={TEMPLATES_URL}
              rel='noopener noreferrer'
            >
              Create and manage templates
            </Button>
          </>
        }
        isChecked={snapshot.mode === 'template'}
        onChange={() => dispatch(changeSnapshotMode('template'))}
        className='pf-v6-u-pb-sm'
        body={
          snapshot.mode === 'template' && (
            <Templates template={snapshot.template} />
          )
        }
      />
    </FormGroup>
  );
};

export default Snapshot;
