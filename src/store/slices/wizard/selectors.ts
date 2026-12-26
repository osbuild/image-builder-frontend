import { createSelector } from '@reduxjs/toolkit';

import { RootState } from '@/store';

import { selectInstallerSlice } from './installer';

const selectRootState = (state: RootState) => state.wizard;

export const selectBaseSettings = createSelector(
  [selectRootState],
  ({ details, output, content, registration, cloudProviders }) => ({
    details,
    output,
    content,
    registration,
    cloud: cloudProviders,
  }),
);

export const selectAdvancedSettings = createSelector(
  [selectRootState, selectInstallerSlice],
  (wizard, installer) => ({
    filesystem: wizard.filesystem,
    system: wizard.system,
    users: wizard.users,
    installer,
  }),
);

export const selectWizardState = createSelector(
  [selectBaseSettings, selectAdvancedSettings],
  (base, advanced) => ({ base, advanced }),
);
