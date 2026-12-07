import React, { type PropsWithChildren } from 'react';

import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { UNIT_GIB } from '@/constants';
import {
  changeImageTypes,
  changePartitionMinSize,
  initialState,
} from '@/store/slices/wizard';
import { createTestStore } from '@/test/testUtils';

import { useFilesystemVerification } from '..';

const mockUseSecuritySummary = vi.fn();

vi.mock('@/store/api/backend', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/store/api/backend')>()),
  useSecuritySummary: () => mockUseSecuritySummary(),
}));

test('checks committed sizes only when the target supports filesystem customization', () => {
  mockUseSecuritySummary.mockReturnValue({ filesystem: [] });
  const store = createTestStore(
    {
      output: { ...initialState.output, imageTypes: ['guest-image'] },
      filesystem: {
        mode: 'basic',
        filesystem: {
          partitions: [
            { id: 'root', mountpoint: '/', min_size: '5', unit: 'GiB' },
          ],
        },
      },
    },
    { preloadedState: { env: { isOnPremise: true } } },
  );
  const wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>{children}</Provider>
  );
  const { result, rerender } = renderHook(useFilesystemVerification, {
    wrapper,
  });

  expect(result.current).toEqual({
    pending: false,
    invalid: false,
    errors: [],
  });

  mockUseSecuritySummary.mockReturnValue({
    filesystem: [{ mountpoint: '/', min_size: 10 * UNIT_GIB }],
  });
  rerender();
  expect(result.current).toEqual({
    pending: false,
    invalid: true,
    errors: [
      {
        message: 'Minimum size must be at least 10 GiB',
        path: ['filesystem', 'partitions', 0, 'min_size'],
      },
    ],
  });

  act(() => {
    store.dispatch(changePartitionMinSize({ id: 'root', min_size: '10' }));
  });
  expect(result.current).toEqual({
    pending: false,
    invalid: false,
    errors: [],
  });

  act(() => {
    store.dispatch(changeImageTypes(['image-installer']));
    store.dispatch(changePartitionMinSize({ id: 'root', min_size: '5' }));
  });
  expect(result.current).toEqual({
    pending: false,
    invalid: false,
    errors: [],
  });
});
