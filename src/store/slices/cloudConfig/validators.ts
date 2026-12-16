import z from 'zod';

import {
  awsBucketSchema,
  awsCredsPathSchema,
  awsProfileSchema,
  awsRegionSchema,
  cloudConfigSliceSchema,
} from './schemas';

import { validateSchema } from '../wizard/validators';

export const validateAwsBucket = (bucket: string) => {
  const result = validateSchema(awsBucketSchema, bucket);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateAwsProfile = (profile: string) => {
  const result = validateSchema(awsProfileSchema, profile);

  return {
    data: result.data,
    errors: result.issues,
  };
};
export const validateAwsCredentials = (path: string) => {
  const result = validateSchema(awsCredsPathSchema, path);

  return {
    data: result.data,
    errors: result.issues,
  };
};
export const validateAwsRegion = (region: string) => {
  const result = validateSchema(awsRegionSchema, region);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateConfigSlice = (
  config: z.infer<typeof cloudConfigSliceSchema>,
) => {
  const result = validateSchema(cloudConfigSliceSchema, config);

  return {
    data: result.data,
    errors: result.issues,
  };
};
