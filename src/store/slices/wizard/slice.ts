import { combineSlices } from '@reduxjs/toolkit';

import { cloudProvidersSlice, cloudProvidersState } from './cloud';
import { complianceSlice, complianceState } from './compliance';
import { contentSlice, contentState } from './content';
import { detailsSlice, detailsState } from './details';
import { filesystemSlice, filesystemState } from './filesystem';
import { installerSlice, installerState } from './installer';
import { outputSlice, outputState } from './output';
import { registrationSlice, registrationState } from './registration';
import { systemSlice, systemState } from './system';
import { usersSlice, usersState } from './users';
import { validationSlice, validationState } from './validation';

export const wizardReducer = combineSlices({
  cloudProviders: cloudProvidersSlice.reducer,
  compliance: complianceSlice.reducer,
  content: contentSlice.reducer,
  details: detailsSlice.reducer,
  filesystem: filesystemSlice.reducer,
  installer: installerSlice.reducer,
  output: outputSlice.reducer,
  registration: registrationSlice.reducer,
  system: systemSlice.reducer,
  users: usersSlice.reducer,
  validation: validationSlice.reducer,
});

export type WizardState = ReturnType<typeof wizardReducer>;

export const initialState: WizardState = {
  cloudProviders: cloudProvidersState,
  compliance: complianceState,
  content: contentState,
  details: detailsState,
  filesystem: filesystemState,
  installer: installerState,
  output: outputState,
  registration: registrationState,
  system: systemState,
  users: usersState,
  validation: validationState,
};
