import { blueprintNameSchema, detailsSliceSchema } from './schemas';
import { DetailsSlice } from './types';

import { validateSchema } from '../validators';

export const validateBlueprintName = (name: string) => {
  const { data, issues } = validateSchema(blueprintNameSchema, name);

  return {
    data,
    errors: issues,
  };
};

export const validateDetailsSlice = (details: DetailsSlice) => {
  const { data, issues } = validateSchema(detailsSliceSchema, details);

  return {
    data,
    errors: issues,
  };
};
