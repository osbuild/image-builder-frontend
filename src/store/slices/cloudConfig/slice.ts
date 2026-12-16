import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { emptyAWSConfigState, initialState } from './state';
import type { AwsCloudConfig } from './types';

export const cloudProviderConfigSlice = createSlice({
  name: 'cloudConfig',
  initialState,
  reducers: {
    setAWSConfig: (
      state,
      action: PayloadAction<AwsCloudConfig | undefined>,
    ) => {
      state.aws = action.payload;
    },
    changeAWSBucketName: (state, action: PayloadAction<string>) => {
      if (!state.aws) {
        state.aws = {
          ...emptyAWSConfigState,
          bucket: action.payload,
        };
        return;
      }
      state.aws.bucket = action.payload;
    },
    changeAWSProfile: (state, action: PayloadAction<string>) => {
      if (!state.aws) {
        state.aws = {
          ...emptyAWSConfigState,
          profile: action.payload,
        };
        return;
      }
      state.aws.profile = action.payload;
    },
    changeAWSRegion: (state, action: PayloadAction<string>) => {
      if (!state.aws) {
        state.aws = {
          ...emptyAWSConfigState,
          region: action.payload,
        };
        return;
      }
      state.aws.region = action.payload;
    },
    changeAWSCredsPath: (state, action: PayloadAction<string>) => {
      if (!state.aws) {
        state.aws = {
          ...emptyAWSConfigState,
          credentials: action.payload,
        };
        return;
      }
      state.aws.credentials = action.payload;
    },
  },
});

export const {
  changeAWSBucketName,
  changeAWSProfile,
  changeAWSRegion,
  changeAWSCredsPath,
  setAWSConfig,
} = cloudProviderConfigSlice.actions;
