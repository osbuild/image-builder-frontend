import { blueprintDescriptionSchema, blueprintNameSchema } from './schemas';

import { validateSchema } from '../validators';

export const validateBlueprintName = (name: string) => {
  const { data, issues } = validateSchema(blueprintNameSchema, name);

  return {
    data,
    errors: issues,
  };
};

export const validateBlueprintDescription = (description: string) => {
  const { data, issues } = validateSchema(
    blueprintDescriptionSchema,
    description,
  );

  return {
    data,
    errors: issues,
  };
};
