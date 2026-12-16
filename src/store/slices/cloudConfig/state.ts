import { AwsCloudConfig, CloudProviderConfigSlice } from './types';

export const emptyAWSConfigState: AwsCloudConfig = {
  bucket: '',
  region: '',
  profile: '',
  credentials: '',
};

export const initialState: CloudProviderConfigSlice = {
  aws: undefined,
};
