import z from 'zod';

export const awsBucketSchema = z
  .string()
  .min(1, 'Bucket name is required')
  .pipe(
    z
      .string()
      .regex(
        /^[a-z0-9](?:[a-z0-9]|[-.](?=[a-z0-9])){1,61}[a-z0-9]$/,
        'Invalid bucket',
      ),
  )
  .refine(
    (bucket) => !/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(bucket),
    'Bucket name cannot be an IP address',
  );

export const awsProfileSchema = z
  .string()
  .min(1, 'Profile is required')
  .pipe(z.string().regex(/^[A-Za-z0-9_.-]+$/, 'Invalid profile'));

export const awsCredsPathSchema = z
  .string()
  .min(1, 'Credentials path is required')
  .pipe(
    z.string().regex(/^(?:\/[^/\0]*)*\/(?!\.{1,2}$)[^/\0]+$/, 'Invalid path'),
  );

export const awsRegionSchema = z
  .string()
  .min(1, 'Region is required')
  .pipe(
    z.string().regex(/^[a-z]{2,4}(?:-[a-z]+)+-[1-9][0-9]*$/, 'Invalid region'),
  );

export const awsConfigSchema = z.object({
  bucket: awsBucketSchema,
  profile: awsProfileSchema,
  credentials: awsCredsPathSchema,
  region: awsRegionSchema,
});

export const cloudConfigSliceSchema = z.object({
  aws: awsConfigSchema.optional(),
});
