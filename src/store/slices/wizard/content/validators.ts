import z from 'zod';

import { contentSliceSchema, snapshotDateSchema } from './schemas';

import { validateSchema } from '../validators';

export const validateSnapshotDate = (
  date?: string | undefined,
  mode: 'template' | 'snapshot' | 'latest' = 'snapshot',
) => {
  if (mode !== 'snapshot') {
    return {
      errors: [],
    };
  }

  const { data, issues } = validateSchema(snapshotDateSchema, date ?? '');

  return {
    data,
    errors: issues,
  };
};

export const validateContentSlice = (
  slice: z.infer<typeof contentSliceSchema>,
) => {
  const { data, issues } = validateSchema(contentSliceSchema, slice);

  return {
    data,
    errors: issues,
  };
};
