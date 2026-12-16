import type { RootState } from '@/store';

export const selectAWSConfig = (state: RootState) => {
  return state.cloudConfig.aws;
};

export const selectAWSBucketName = (state: RootState) => {
  if (!state.cloudConfig.aws) return;
  return state.cloudConfig.aws.bucket;
};

export const selectAWSProfile = (state: RootState) => {
  if (!state.cloudConfig.aws) return;
  return state.cloudConfig.aws.profile;
};

export const selectAWSRegion = (state: RootState) => {
  if (!state.cloudConfig.aws) return;
  return state.cloudConfig.aws.region;
};

export const selectAWSCredsPath = (state: RootState) => {
  if (!state.cloudConfig.aws) return;
  return state.cloudConfig.aws.credentials;
};
