import React, { type PropsWithChildren } from 'react';

import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { initialState } from '@/store/slices/wizard';
import { createTestStore } from '@/test/testUtils';

import { useMergeErrors } from '..';

const validationErrors = [
  { message: 'Required field' },
  { message: 'Must be positive' },
];
const verificationErrors = [{ message: 'Verification failed' }];

test.each([
  {
    name: 'prefers validation errors when both checks fail',
    forceShowErrors: true,
    expectedErrors: validationErrors,
    message: 'Required field',
  },
  {
    name: 'keeps blocking issues without forcing the first message to show',
    forceShowErrors: false,
    expectedErrors: validationErrors,
  },
  {
    name: 'ignores errors for fields that do not apply',
    forceShowErrors: true,
    isApplicable: false,
    expectedErrors: [],
  },
])('$name', ({ forceShowErrors, isApplicable, expectedErrors, message }) => {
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

  expect(result.current).toEqual({ errors: expectedErrors, message });
});
