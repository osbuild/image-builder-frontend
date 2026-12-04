import React, { type PropsWithChildren } from 'react';

import { skipToken } from '@reduxjs/toolkit/query';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { emptyRegistrationState } from '@/store/slices/wizard';
import { createTestStore } from '@/test/testUtils';

import { useActivationKeyVerification } from '..';

const mockUseCustomizationRestrictions = vi.fn();
const mockUseShowActivationKeyQuery = vi.fn();

vi.mock('@/store/api/distributions', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/store/api/distributions')>()),
  useCustomizationRestrictions: () => mockUseCustomizationRestrictions(),
}));

vi.mock('@/store/api/rhsm', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/store/api/rhsm')>()),
  useShowActivationKeyQuery: (...args: unknown[]) =>
    mockUseShowActivationKeyQuery(...args),
}));

test('skips a persisted activation key when registration is hidden', () => {
  mockUseCustomizationRestrictions.mockReturnValue({
    restrictions: { registration: { shouldHide: true } },
  });
  mockUseShowActivationKeyQuery.mockReturnValue({
    isFetching: false,
    isError: true,
  });
  const store = createTestStore(
    {
      registration: {
        ...emptyRegistrationState,
        activationKey: 'key',
      },
    },
    { preloadedState: { env: { isOnPremise: false } } },
  );
  const wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>{children}</Provider>
  );
  const { result } = renderHook(useActivationKeyVerification, { wrapper });

  expect(mockUseShowActivationKeyQuery).toHaveBeenCalledWith(skipToken);
  expect(result.current).toEqual({
    pending: false,
    errors: [],
    invalid: false,
  });
});
