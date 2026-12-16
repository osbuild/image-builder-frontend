import z from 'zod';

import { awsConfigSchema, cloudConfigSliceSchema } from './schemas';

export type AwsCloudConfig = z.infer<typeof awsConfigSchema>;
export type CloudProviderConfigSlice = z.infer<typeof cloudConfigSliceSchema>;
