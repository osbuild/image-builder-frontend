import { createSelector } from '@reduxjs/toolkit';

import { RootState } from '@/store';

import { selectUserGroups, selectUsers } from '../users';

export const selectUnattended = (state: RootState) => {
  return state.wizard.installer.unattended;
};

export const selectSudoNopasswd = (state: RootState) => {
  return state.wizard.installer.sudoNopasswd;
};

export const selectKnownNames = createSelector(
  [selectUsers, selectUserGroups],
  (users, groups) => {
    return [
      ...users.filter((u) => u.name.trim()).map((u) => u.name),
      ...groups.filter((g) => g.name.trim()).map((g) => `%${g.name}`),
    ];
  },
);

export const selectInstallerSlice = createSelector(
  [selectSudoNopasswd, selectKnownNames],
  (sudoNopasswd, knownNames) => ({
    sudoNopasswd,
    knownNames,
  }),
);
