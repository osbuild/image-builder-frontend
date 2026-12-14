import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { initialState } from './state';

import { initializeWizard, loadWizardState } from '../actions';

export const installerSlice = createSlice({
  name: 'wizard/installer',
  initialState,
  reducers: {
    changeUnattended: (state, action: PayloadAction<boolean>) => {
      state.unattended = action.payload;
    },
    addSudoNopasswd: (state, action: PayloadAction<string>) => {
      if (!state.sudoNopasswd.some((entry) => entry === action.payload)) {
        state.sudoNopasswd.push(action.payload);
      }
    },
    removeSudoNopasswd: (state, action: PayloadAction<string>) => {
      const index = state.sudoNopasswd.findIndex(
        (entry) => entry === action.payload,
      );
      if (index !== -1) {
        state.sudoNopasswd.splice(index, 1);
      }
    },
    clearInstaller: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // we need to add these cases so that the submodule slice also
      // reacts to the top-level initialize and loadWizardState calls
      .addCase(initializeWizard, () => initialState)
      .addCase(
        loadWizardState,
        // Payload may lack `installer` if loading a blueprint serialised before
        // this subslice existed, so fall back defensively despite the type.
        (_state, action) =>
          (action.payload as Partial<typeof action.payload>).installer ??
          initialState,
      );
  },
});

export const {
  changeUnattended,
  addSudoNopasswd,
  removeSudoNopasswd,
  clearInstaller,
} = installerSlice.actions;
