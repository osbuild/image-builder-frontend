import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
  BootcDistributionItem,
  Distributions,
  ImageRequest,
} from '@/store/api/backend';

import { emptyImageModeState, initialState } from './state';
import { ImageSourceType, SupportedImageTypes } from './types';

import { initializeWizard, loadWizardState } from '../actions';

export const outputSlice = createSlice({
  name: 'wizard/output',
  initialState,
  reducers: {
    changeImageOutputMode: (
      state,
      action: PayloadAction<'image' | 'package'>,
    ) => {
      if (state.mode === action.payload) return;

      const { architecture, distribution, imageTypes } = state;
      const base = { architecture, distribution, imageTypes };
      if (action.payload === 'image') {
        return { ...emptyImageModeState, ...base };
      }
      return { ...base, mode: 'package' };
    },
    changeImageReference: (state, action: PayloadAction<string>) => {
      if (state.mode === 'package') return;
      state.reference = action.payload;
    },
    changeImageSourceType: (state, action: PayloadAction<ImageSourceType>) => {
      if (state.mode !== 'image') return;
      state.type = action.payload;
      // Clear the selected image when switching source types
      state.reference = '';
    },
    changeIsoPayloadReference: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      if (state.mode !== 'image') return;
      state.isoPayloadReference = action.payload;
    },
    changeBootcDistributions: (
      state,
      action: PayloadAction<BootcDistributionItem[]>,
    ) => {
      if (state.mode !== 'image') return;
      state.bootcDistributions = action.payload;
    },
    changeArchitecture: (
      state,
      action: PayloadAction<ImageRequest['architecture']>,
    ) => {
      state.architecture = action.payload;
    },
    changeDistribution: (state, action: PayloadAction<Distributions>) => {
      state.distribution = action.payload;
    },
    changeImageTypes: (state, action: PayloadAction<SupportedImageTypes[]>) => {
      state.imageTypes = action.payload;
      if (state.mode === 'package') return;
      // isoPayloadReference is only relevant for bootable-container-iso,
      // clear it when that image type is no longer selected
      if (!action.payload.includes('bootable-container-iso')) {
        state.isoPayloadReference = undefined;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // we need to add these cases so that the submodule slice also
      // reacts to the top-level initialize and loadWizardState calls
      .addCase(initializeWizard, () => initialState)
      .addCase(
        loadWizardState,
        // Payload may lack `details` if loading a blueprint serialised before
        // this subslice existed, so fall back defensively despite the type.
        (_state, action) =>
          (action.payload as Partial<typeof action.payload>).output ??
          initialState,
      );
  },
});

export const {
  changeImageOutputMode,
  changeImageReference,
  changeImageSourceType,
  changeIsoPayloadReference,
  changeBootcDistributions,
  changeArchitecture,
  changeDistribution,
  changeImageTypes,
} = outputSlice.actions;
