import React, { type PropsWithChildren } from 'react';

import { act, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';

import { changeBlueprintName, initialState } from '@/store/slices/wizard';
import {
  createTestStore,
  emptyBlueprintsResponse,
  fetchMock,
} from '@/test/testUtils';

import { useBlueprintNameVerification } from '..';

beforeEach(() => {
  fetchMock.enableMocks();
});

afterEach(() => {
  fetchMock.resetMocks();
  fetchMock.disableMocks();
});

test('waits for a changed name even when the previous lookup failed', async () => {
  fetchMock.mockResponseOnce('{}', { status: 500 });
  fetchMock.mockResponseOnce(JSON.stringify(emptyBlueprintsResponse));

  const store = createTestStore({
    details: {
      ...initialState.details,
      blueprint: { ...initialState.details.blueprint, name: 'Original Name' },
    },
  });
  const { result } = renderHook(useBlueprintNameVerification, {
    wrapper: ({ children }: PropsWithChildren) => (
      <Provider store={store}>{children}</Provider>
    ),
  });

  expect(result.current).toEqual({ pending: true, errors: [], blocking: true });
  await waitFor(() => {
    expect(result.current).toEqual({
      pending: false,
      errors: [],
      blocking: false,
    });
  });

  act(() => {
    store.dispatch(changeBlueprintName('New Name'));
  });

  expect(result.current).toEqual({ pending: true, errors: [], blocking: true });
  expect(fetchMock).toHaveBeenCalledTimes(1);

  await waitFor(() => {
    expect(result.current).toEqual({
      pending: false,
      errors: [],
      blocking: false,
    });
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
