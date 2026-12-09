import { createSelector } from '@reduxjs/toolkit';

import { selectSudoNopasswd, selectUnattended } from './selectors';

export const mapInstallerCustomizations = createSelector(
  [selectUnattended, selectSudoNopasswd],
  (unattended, sudoNopasswd) => {
    if (!unattended && sudoNopasswd.length === 0) {
      return undefined;
    }

    return {
      installer: {
        ...(unattended && { unattended }),
        ...(sudoNopasswd.length > 0 && {
          'sudo-nopasswd': sudoNopasswd,
        }),
      },
    };
  },
);
