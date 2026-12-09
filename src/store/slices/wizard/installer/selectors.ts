import { RootState } from '@/store';

export const selectUnattended = (state: RootState) => {
  return state.wizard.installer.unattended;
};

export const selectSudoNopasswd = (state: RootState) => {
  return state.wizard.installer.sudoNopasswd;
};

export const selectInstallerSlice = (state: RootState) =>
  state.wizard.installer;
