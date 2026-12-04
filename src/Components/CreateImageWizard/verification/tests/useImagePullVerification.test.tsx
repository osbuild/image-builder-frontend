import React, { type PropsWithChildren } from 'react';

import { skipToken } from '@reduxjs/toolkit/query';
import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import {
  changeBlueprintMode,
  changeImageSource,
  initialState,
} from '@/store/slices/wizard';
import { createTestStore } from '@/test/testUtils';

import { useImagePullVerification } from '..';

const KVM_REF = 'registry.redhat.io/rhel10/rhel-bootc-kvm:latest';
const AWS_REF = 'registry.redhat.io/rhel10/rhel-bootc-aws:latest';

const mockUseGetImageExistsQuery = vi.fn();

vi.mock('@/store/api/backend', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/store/api/backend')>()),
  useGetImageExistsQuery: (...args: unknown[]) =>
    mockUseGetImageExistsQuery(...args),
  useGetRegistryAuthStatusQuery: () => ({
    data: { status: 'authenticated' },
  }),
}));

test('waits for the newly selected image and does not reuse the previous image result', () => {
  const store = createTestStore(
    {
      details: {
        ...initialState.details,
        blueprint: { ...initialState.details.blueprint, mode: 'image' },
      },
      output: { ...initialState.output, imageSource: KVM_REF },
    },
    { preloadedState: { env: { isOnPremise: true } } },
  );
  const wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>{children}</Provider>
  );
  let isFetching = true;
  mockUseGetImageExistsQuery.mockImplementation((arg) => {
    if (arg.reference === KVM_REF) {
      return { data: true, currentData: true, isFetching: false };
    }
    if (arg.reference === AWS_REF) {
      return { data: true, currentData: undefined, isFetching };
    }
    return { isFetching: false };
  });

  const { result, rerender } = renderHook(useImagePullVerification, {
    wrapper,
  });
  expect(result.current).toEqual({
    pending: false,
    errors: [],
    invalid: false,
  });

  act(() => {
    store.dispatch(changeImageSource(AWS_REF));
  });
  expect(result.current).toEqual({
    pending: true,
    errors: [],
    invalid: true,
  });

  // The new lookup settled without confirming the image. RTK Query can still
  // expose the previous image's successful result as `data`.
  isFetching = false;
  rerender();
  expect(result.current).toEqual({
    pending: false,
    errors: [
      {
        message: 'Bootc container must be pulled before proceeding',
        path: ['output', 'imageSource'],
      },
    ],
    invalid: true,
  });

  mockUseGetImageExistsQuery.mockClear();
  act(() => {
    store.dispatch(changeBlueprintMode('package'));
  });
  expect(result.current).toEqual({
    pending: false,
    errors: [],
    invalid: false,
  });
  expect(mockUseGetImageExistsQuery).toHaveBeenCalledWith(skipToken);
  expect(mockUseGetImageExistsQuery).not.toHaveBeenCalledWith({
    reference: AWS_REF,
  });
});
