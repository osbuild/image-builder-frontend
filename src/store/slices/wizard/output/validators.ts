import { outputSliceSchema } from './schemas';
import { OutputSlice } from './types';

import { validateSchema } from '../validators';

export const validateOutputSlice = (output: OutputSlice) => {
  const result = validateSchema(outputSliceSchema, output);

  return {
    data: result.data,
    errors: result.issues,
  };
};
