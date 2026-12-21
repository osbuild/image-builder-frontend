import { snapshotDateSchema } from './schemas';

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
