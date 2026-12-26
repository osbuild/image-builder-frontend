import {
  AwsOptions,
  AzureOptions,
  CloudProviderSlice,
  GcpOptions,
} from './types';

export const emptyAzureState: AzureOptions = {
  tenantId: '',
  subscriptionId: '',
  resourceGroup: '',
  hyperVGeneration: 'V2',
};

export const emptyGcpState: GcpOptions = {
  accountType: 'user',
  email: '',
};

export const emptyAwsState: AwsOptions = {
  shareMethod: 'manual',
  accountId: '',
};

export const initialState: CloudProviderSlice = {
  aws: undefined,
  azure: undefined,
  gcp: undefined,
};
