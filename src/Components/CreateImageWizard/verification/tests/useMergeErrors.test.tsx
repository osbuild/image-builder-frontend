import React, { type PropsWithChildren } from 'react';

import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { initialState } from '@/store/slices/wizard';
import { createTestStore } from '@/test/testUtils';

import { useMergeErrors } from '..';

const validationErrors = [{ message: 'Required field' }];
const verificationErrors = [{ message: 'Verification failed' }];

test.each([
  {
    name: 'prefers validation errors when both checks fail',
    forceShowErrors: true,
    expected: 'Required field',
  },
  {
    name: 'hides errors until they are forced',
    forceShowErrors: false,
  },
  {
    name: 'hides errors for fields that do not apply',
    forceShowErrors: true,
    isApplicable: false,
  },
])('$name', ({ forceShowErrors, isApplicable, expected }) => {
  const store = createTestStore({
    validation: { ...initialState.validation, forceShowErrors },
  });
  const { result } = renderHook(
    () => useMergeErrors(validationErrors, verificationErrors, isApplicable),
    {
      wrapper: ({ children }: PropsWithChildren) => (
        <Provider store={store}>{children}</Provider>
      ),
    },
  );

  expect(result.current).toBe(expected);
});
